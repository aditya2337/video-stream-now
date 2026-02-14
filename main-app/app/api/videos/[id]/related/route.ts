import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  videos,
  users,
  videoCategories,
} from "@/lib/db/schema";
import { and, desc, eq, inArray, ne } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getPublicUrl } from "@/lib/storage";

/**
 * GET /api/videos/[id]/related
 *
 * Returns up to `limit` related videos. Relatedness is determined by:
 * 1. Videos in the same categories as the current video
 * 2. Videos by the same uploader
 * 3. Fallback to recent public videos if not enough results
 *
 * Results exclude the current video and are sorted by view count (descending).
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: videoId } = await params;
  const { searchParams } = new URL(req.url);
  const limit = Math.min(parseInt(searchParams.get("limit") || "12"), 20);

  // Get the current video's categories and uploader
  const currentVideo = await db
    .select({
      userId: videos.userId,
    })
    .from(videos)
    .where(eq(videos.id, videoId))
    .then((rows) => rows[0]);

  if (!currentVideo) {
    return NextResponse.json({ error: "Video not found" }, { status: 404 });
  }

  // Get the categories for this video
  const currentCategories = await db
    .select({ categoryId: videoCategories.categoryId })
    .from(videoCategories)
    .where(eq(videoCategories.videoId, videoId));

  const categoryIds = currentCategories.map((c) => c.categoryId);

  type RelatedVideo = {
    id: string;
    title: string;
    thumbnailKey: string | null;
    duration: number | null;
    viewCount: number;
    createdAt: Date;
    user: { id: string; name: string | null; image: string | null };
  };

  const relatedMap = new Map<string, { video: RelatedVideo; score: number }>();

  // Strategy 1: Videos sharing categories (highest relevance)
  if (categoryIds.length > 0) {
    const categoryRelated = await db
      .select({
        id: videos.id,
        title: videos.title,
        thumbnailKey: videos.thumbnailKey,
        duration: videos.duration,
        viewCount: videos.viewCount,
        createdAt: videos.createdAt,
        user: {
          id: users.id,
          name: users.name,
          image: users.image,
        },
      })
      .from(videos)
      .innerJoin(users, eq(videos.userId, users.id))
      .innerJoin(videoCategories, eq(videoCategories.videoId, videos.id))
      .where(
        and(
          inArray(videoCategories.categoryId, categoryIds),
          ne(videos.id, videoId),
          eq(videos.status, "ready"),
          eq(videos.visibility, "public")
        )
      )
      .orderBy(desc(videos.viewCount))
      .limit(limit * 2); // Over-fetch to allow deduplication

    for (const v of categoryRelated) {
      if (!relatedMap.has(v.id)) {
        relatedMap.set(v.id, { video: v, score: 3 });
      }
    }
  }

  // Strategy 2: More videos by the same uploader
  if (relatedMap.size < limit) {
    const uploaderRelated = await db
      .select({
        id: videos.id,
        title: videos.title,
        thumbnailKey: videos.thumbnailKey,
        duration: videos.duration,
        viewCount: videos.viewCount,
        createdAt: videos.createdAt,
        user: {
          id: users.id,
          name: users.name,
          image: users.image,
        },
      })
      .from(videos)
      .innerJoin(users, eq(videos.userId, users.id))
      .where(
        and(
          eq(videos.userId, currentVideo.userId),
          ne(videos.id, videoId),
          eq(videos.status, "ready"),
          eq(videos.visibility, "public")
        )
      )
      .orderBy(desc(videos.viewCount))
      .limit(limit);

    for (const v of uploaderRelated) {
      if (!relatedMap.has(v.id)) {
        relatedMap.set(v.id, { video: v, score: 2 });
      }
    }
  }

  // Strategy 3: Fallback to popular public videos
  if (relatedMap.size < limit) {
    const remaining = limit - relatedMap.size;
    const fallback = await db
      .select({
        id: videos.id,
        title: videos.title,
        thumbnailKey: videos.thumbnailKey,
        duration: videos.duration,
        viewCount: videos.viewCount,
        createdAt: videos.createdAt,
        user: {
          id: users.id,
          name: users.name,
          image: users.image,
        },
      })
      .from(videos)
      .innerJoin(users, eq(videos.userId, users.id))
      .where(
        and(
          ne(videos.id, videoId),
          eq(videos.status, "ready"),
          eq(videos.visibility, "public")
        )
      )
      .orderBy(desc(videos.viewCount))
      .limit(remaining + relatedMap.size); // Over-fetch to allow filtering

    for (const v of fallback) {
      if (!relatedMap.has(v.id) && relatedMap.size < limit) {
        relatedMap.set(v.id, { video: v, score: 1 });
      }
    }
  }

  // Sort by score (relevance) then view count, and take top `limit`
  const sorted = Array.from(relatedMap.values())
    .sort((a, b) => b.score - a.score || b.video.viewCount - a.video.viewCount)
    .slice(0, limit)
    .map(({ video }) => ({
      ...video,
      thumbnailUrl: video.thumbnailKey
        ? getPublicUrl(video.thumbnailKey)
        : null,
    }));

  return NextResponse.json(sorted);
}
