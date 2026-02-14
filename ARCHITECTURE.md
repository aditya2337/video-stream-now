# Architecture Plan — Video Streaming Platform

> This document is the single source of truth for the system design. Every agent session should read this before starting work to understand the full picture, current progress, and what comes next.

## Overview

A YouTube-like video upload and streaming platform. Users can upload videos, which are transcoded into multiple resolutions (HLS), and then streamed with adaptive bitrate playback. The platform includes social features: comments, likes, subscriptions, channels, categories, and search.

## Monorepo Structure

```
video-streaming/
├── main-app/                  Next.js 16 — frontend + BFF (auth, API routes, server actions)
├── monochrome/                Design system (@video/monochrome)
├── services/
│   └── video-processor/       Go — FFmpeg transcoding worker
├── docker-compose.yml         Local dev: Redis, Meilisearch, Minio (S3-compatible)
├── AGENTS.md                  Coding conventions for AI agents
├── ARCHITECTURE.md            This file — system design and build plan
└── nx.json                    Nx workspace config
```

## Architecture Diagram

```
┌───────────────────────────────────────────────────────────────┐
│                     main-app (Next.js 16)                    │
│                                                              │
│  Pages:                    Data layer:                       │
│  - / (home feed)           - API routes (GET) → useQuery     │
│  - /upload                 - Server actions → useMutation    │
│  - /watch/[id]             - Auth.js v5 session              │
│  - /channel/[id]                                             │
│  - /search                 Player:                           │
│  - /profile                - HLS.js for adaptive streaming   │
│                                                              │
└────────────┬────────────────────────────┬────────────────────┘
             │                            │
             ▼                            ▼
┌────────────────────────┐   ┌─────────────────────────────────┐
│   PostgreSQL           │   │   S3-compatible Storage         │
│                        │   │   (MinIO / R2 / AWS S3)         │
│  users, accounts       │   │  /raw/{videoId}/original.mp4    │
│  videos                │   │  /processed/{videoId}/          │
│  comments              │   │    ├── master.m3u8              │
│  likes                 │   │    ├── 360p/  chunks + playlist │
│  subscriptions         │   │    ├── 720p/  chunks + playlist │
│  categories            │   │    ├── 1080p/ chunks + playlist │
│  video_categories      │   │    └── thumbnail.jpg            │
│                        │   │                                 │
└────────────────────────┘   └──────────┬──────────────────────┘
                                        │
┌───────────────────────┐  ┌────────────▼──────────────────────┐
│   Meilisearch         │  │   Video Processor (Go)            │
│                       │  │                                   │
│  - Video title,       │  │  - Redis queue (asynq)            │
│    description, tags  │  │  - FFmpeg transcoding             │
│  - Typo-tolerant      │  │    → 360p, 720p, 1080p HLS       │
│    full-text search   │  │  - Thumbnail extraction           │
│                       │  │  - Upload processed files to S3   │
│                       │  │  - Update video status in DB      │
└───────────────────────┘  └───────────────────────────────────┘
```

## Technology Choices

### Frontend & BFF

| Technology | Purpose |
|------------|---------|
| Next.js 16 | Frontend framework, server components, server actions, API routes |
| Auth.js v5 | Authentication (Google OAuth + email/password credentials) |
| Drizzle ORM | Type-safe database access from Next.js |
| React Query | Client-side data fetching (`useQuery`) and mutations (`useMutation`) |
| HLS.js | Client-side adaptive bitrate video player |
| monochrome | In-house design system — all UI components and styling |

### Storage

| Technology | Purpose | Why |
|------------|---------|-----|
| PostgreSQL | Relational data (users, videos, comments, likes, etc.) | Already in use, Drizzle ORM integration |
| S3-compatible storage | Object storage for video files, HLS chunks, thumbnails | Provider-agnostic — MinIO for local dev, Cloudflare R2 or AWS S3 for production. Uses `@aws-sdk/client-s3` which works with any S3-compatible API |
| Redis | Job queue backend for video processing | Required by asynq (Go) / BullMQ (Node) |

### Video Processing

| Technology | Purpose | Why |
|------------|---------|-----|
| Go | Worker service language | Single binary, low memory, excellent concurrency for I/O orchestration |
| FFmpeg | Video transcoding + HLS segmentation + thumbnail extraction | Industry standard, handles all formats |
| asynq | Redis-based job queue for Go | BullMQ-equivalent for Go, simple and reliable |

### Search

| Technology | Purpose | Why |
|------------|---------|-----|
| Meilisearch | Full-text search for videos | Typo-tolerant, fast, single binary, easy to self-host |

## Database Schema

All tables live in `main-app/lib/db/schema.ts` and are managed via Drizzle Kit migrations.

### Existing Tables

- `users` — id, name, email, emailVerified, image, password, createdAt, updatedAt
- `accounts` — OAuth provider link table (userId, provider, providerAccountId, tokens)
- `sessions` — session tokens (used by Drizzle adapter, JWT strategy in practice)
- `verificationTokens` — email verification tokens

### New Tables

```
videos
  id              text PK (crypto.randomUUID)
  userId          text FK → users.id ON DELETE CASCADE
  title           text NOT NULL
  description     text
  status          text NOT NULL DEFAULT 'uploading'
                    — uploading | processing | ready | failed
  visibility      text NOT NULL DEFAULT 'public'
                    — public | unlisted | private
  rawKey          text          — S3 object key for original upload
  hlsKey          text          — S3 object key for master.m3u8
  thumbnailKey    text          — S3 object key for thumbnail
  duration        integer       — duration in seconds
  viewCount       integer DEFAULT 0
  likeCount       integer DEFAULT 0
  commentCount    integer DEFAULT 0
  createdAt       timestamp DEFAULT now()
  updatedAt       timestamp DEFAULT now()

comments
  id              text PK (crypto.randomUUID)
  videoId         text FK → videos.id ON DELETE CASCADE
  userId          text FK → users.id ON DELETE CASCADE
  parentId        text FK → comments.id ON DELETE CASCADE (nullable — for replies)
  content         text NOT NULL
  createdAt       timestamp DEFAULT now()

likes
  userId          text FK → users.id ON DELETE CASCADE
  videoId         text FK → videos.id ON DELETE CASCADE
  PK(userId, videoId)
  createdAt       timestamp DEFAULT now()

subscriptions
  subscriberId    text FK → users.id ON DELETE CASCADE
  channelId       text FK → users.id ON DELETE CASCADE
  PK(subscriberId, channelId)
  createdAt       timestamp DEFAULT now()

categories
  id              text PK (crypto.randomUUID)
  name            text UNIQUE NOT NULL
  slug            text UNIQUE NOT NULL

video_categories
  videoId         text FK → videos.id ON DELETE CASCADE
  categoryId      text FK → categories.id ON DELETE CASCADE
  PK(videoId, categoryId)
```

## Upload Flow

```
1. User selects file on /upload page
   → Client shows file preview and metadata form (title, description, category)

2. Client calls `createVideo` server action
   → Inserts video row in DB with status "uploading"
   → Generates presigned PUT URL for S3-compatible storage
   → Returns { videoId, uploadUrl }

3. Client uploads file directly to storage via presigned URL
   → Shows upload progress bar (XHR/fetch with progress events)
   → File never passes through the Next.js server

4. Client calls `confirmUpload` server action
   → Updates video status to "processing"
   → Enqueues a processing job in Redis (videoId + S3 raw key)

5. Go worker picks up job from Redis
   → Downloads raw file from S3 to temp directory
   → Runs FFmpeg to produce:
     - HLS segments at 360p, 720p, 1080p
     - Master playlist (master.m3u8) referencing all quality levels
      - Thumbnail JPEG extracted at ~25% of video duration
   → Uploads all processed files to S3 under /processed/{videoId}/
   → Updates DB: status → "ready", hlsKey, thumbnailKey, duration

6. Video appears in feed and is playable
```

## Playback Flow

```
1. User navigates to /watch/[id]
   → Server component fetches video metadata from DB
   → If status !== "ready", show processing/error state

2. Client-side HLS.js player loads master.m3u8 from storage
   → Player auto-selects quality based on bandwidth
   → User can manually switch quality

3. View count incremented via server action (debounced, one per session)
```

## Pages & Features

| Route | Component Type | Features |
|-------|---------------|----------|
| `/` | Server + client islands | Video grid, infinite scroll, category filter tabs, trending/recent sorting |
| `/upload` | Client component | Drag-and-drop file picker, progress bar, metadata form (title, description, category, visibility) |
| `/watch/[id]` | Server + client player | HLS.js adaptive player, video info, like button, threaded comments, related videos sidebar |
| `/channel/[id]` | Server + client islands | User's public videos, subscriber count, subscribe/unsubscribe button |
| `/search` | Server + client search bar | Meilisearch-powered search with typo tolerance, results grid |
| `/profile` | Client component | Already built — name, email, password, linked accounts |

## Server Actions (mutations)

All in `main-app/lib/actions/`:

| File | Actions |
|------|---------|
| `profile.ts` | `updateProfile`, `updatePassword` (already built) |
| `video.ts` | `createVideo`, `confirmUpload`, `updateVideo`, `deleteVideo` |
| `comment.ts` | `createComment`, `deleteComment` |
| `like.ts` | `toggleLike` |
| `subscription.ts` | `toggleSubscription` |
| `view.ts` | `recordView` (built — debounced view count increment) |

## API Routes (reads)

All in `main-app/app/api/`:

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/profile` | GET | Current user profile + linked accounts |
| `/api/videos` | GET | Video feed (paginated, filterable by category) — includes `thumbnailUrl` |
| `/api/videos/[id]` | GET | Single video metadata — includes `hlsUrl`, `thumbnailUrl` |
| `/api/videos/[id]/comments` | GET | Comments for a video (paginated) |
| `/api/channel/[id]` | GET | Channel info + videos |
| `/api/search` | GET | Proxy to Meilisearch |

## Go Worker Service

Located at `services/video-processor/`.

### Structure

```
services/video-processor/
├── cmd/
│   └── worker/
│       └── main.go           — Entry point, starts asynq worker
├── internal/
│   ├── tasks/
│   │   └── transcode.go      — FFmpeg transcoding task handler
│   ├── storage/
│   │   └── s3.go             — S3-compatible upload/download
│   └── db/
│       └── postgres.go       — DB connection + video status updates
├── go.mod
├── go.sum
├── Dockerfile
└── README.md
```

### Processing Pipeline

```
1. Receive job: { videoId, rawKey }
2. Download raw file from S3 → /tmp/{videoId}/original
3. Probe video metadata (duration, resolution) via ffprobe
4. Transcode to HLS:
   - 360p:  640x360,   800k bitrate
   - 720p:  1280x720,  2500k bitrate
   - 1080p: 1920x1080, 5000k bitrate
   Each quality level → segments (.ts) + playlist (.m3u8)
5. Generate master playlist (master.m3u8) referencing all quality playlists
6. Extract thumbnail at 25% of duration → thumbnail.jpg
7. Upload all files to S3 under /processed/{videoId}/
8. Update Postgres: status = "ready", hlsKey, thumbnailKey, duration
9. Index video in Meilisearch (title, description, tags)
10. Clean up temp files
```

## Local Development

`docker-compose.yml` at repo root provides:

| Service | Port | Purpose |
|---------|------|---------|
| Redis | 6379 | Job queue for video processing |
| Meilisearch | 7700 | Search engine |
| Minio | 9000 / 9001 | S3-compatible object storage for local dev |

## Environment Variables

New variables to add to `main-app/.env.example`:

```
# S3-compatible storage (MinIO for local dev, Cloudflare R2 or AWS S3 for production)
S3_ENDPOINT=http://localhost:9000       # MinIO local; https://<id>.r2.cloudflarestorage.com for R2
S3_REGION=us-east-1                     # "auto" for R2
S3_ACCESS_KEY_ID=minioadmin             # MinIO default; R2/S3 access key for production
S3_SECRET_ACCESS_KEY=minioadmin         # MinIO default; R2/S3 secret for production
S3_BUCKET_NAME=video-streaming
S3_PUBLIC_URL=http://localhost:9000/video-streaming  # MinIO path-style; custom domain for R2/S3

# Redis (for job queue)
REDIS_URL=redis://localhost:6379

# Meilisearch
MEILISEARCH_URL=http://localhost:7700
MEILISEARCH_API_KEY=
```

Go worker will have its own `.env` / config with the same S3, Redis, Postgres, and Meilisearch credentials.

## Build Phases

### Phase 1 — Database Schema ✅
- [x] Add videos, comments, likes, subscriptions, categories, video_categories tables to Drizzle schema
- [x] Run Drizzle Kit migration
- [x] Seed categories (14 categories)

### Phase 2 — Upload Foundation ✅
- [x] Set up S3-compatible storage client (`@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner`)
- [x] Provider-agnostic storage abstraction (`lib/storage.ts`) — works with MinIO, Cloudflare R2, AWS S3
- [x] Docker Compose with MinIO for local dev (auto-creates bucket)
- [x] `createVideo`, `confirmUpload`, and `deleteVideo` server actions
- [x] Upload page UI (DropZone drag-and-drop component, progress bar, metadata form)
- [x] Public video feed on home page (`GET /api/videos`)
- [x] Dedicated "My Videos" page at `/videos` (`GET /api/videos/mine`)
- [x] Reusable `VideoGrid` component with configurable endpoint, query key, and empty states
- [x] Categories API route (`GET /api/categories`)

### Phase 3 — Video Processing ✅
- [x] Add Redis and Meilisearch to `docker-compose.yml`
- [x] Scaffold Go worker service at `services/video-processor/`
- [x] Implement FFmpeg transcoding pipeline (360p, 720p, 1080p HLS)
- [x] Thumbnail extraction
- [x] S3 upload of processed files
- [x] DB status update on completion/failure
- [x] Job enqueue from Next.js (Redis client in server action)

### Phase 4 — Playback ✅
- [x] Install and integrate HLS.js
- [x] Watch page (`/watch/[id]`) with adaptive bitrate player
- [x] Quality selector UI (Dropdown with Auto + per-resolution options)
- [x] View count tracking (`recordView` server action, called once per session on play)
- [x] Video info display (title, description, uploader avatar, view count, like/comment counts, date, duration)
- [x] Processing/uploading/failed states on watch page for non-ready videos
- [x] `GET /api/videos/[id]` API route with visibility-aware access control
- [x] Video feed and My Videos API routes now return `thumbnailUrl` (resolved from S3 key)
- [x] VideoGrid cards link to `/watch/[id]` and display actual thumbnails from S3

### Phase 5 — Social Features ✅
- [x] Like/unlike toggle (server action + optimistic UI via useMutation)
- [x] Threaded comments (create, delete, nested replies)
- [x] Subscribe/unsubscribe toggle
- [x] Channel page (`/channel/[id]`) — user's videos + subscriber count

### Phase 6 — Discovery ✅
- [x] Meilisearch indexing (on video ready + on metadata update)
- [x] Search page (`/search`) with search bar + results grid
- [x] Category filter tabs on home page
- [x] Home feed ranking (recent, trending, most viewed)

### Phase 7 — Polish
- [ ] Infinite scroll (cursor-based pagination)
- [ ] Optimistic UI for likes/subscriptions
- [ ] Related videos sidebar on watch page
- [ ] Error handling and retry logic for failed processing
- [ ] Loading skeletons across all pages
- [ ] Responsive layouts via monochrome primitives
