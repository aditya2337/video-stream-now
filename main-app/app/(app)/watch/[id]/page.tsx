import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { videos, users } from "@/lib/db/schema";
import { eq, and, or } from "drizzle-orm";
import { getPublicUrl } from "@/lib/storage";
import {
  Container,
  Stack,
  Cluster,
  Heading,
  Text,
  Avatar,
  Badge,
  Divider,
} from "@video/monochrome";
import VideoPlayer from "./VideoPlayer";

function formatDuration(seconds: number | null) {
  if (!seconds) return null;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  }
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function formatDate(date: Date) {
  return date.toLocaleDateString(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatViewCount(count: number) {
  if (count === 1) return "1 view";
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(1).replace(/\.0$/, "")}M views`;
  }
  if (count >= 1_000) {
    return `${(count / 1_000).toFixed(1).replace(/\.0$/, "")}K views`;
  }
  return `${count} views`;
}

export default async function WatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const { id } = await params;
  const userId = session.user.id;

  const results = await db
    .select({
      id: videos.id,
      title: videos.title,
      description: videos.description,
      status: videos.status,
      visibility: videos.visibility,
      hlsKey: videos.hlsKey,
      thumbnailKey: videos.thumbnailKey,
      duration: videos.duration,
      viewCount: videos.viewCount,
      likeCount: videos.likeCount,
      commentCount: videos.commentCount,
      createdAt: videos.createdAt,
      userId: videos.userId,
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
        eq(videos.id, id),
        or(
          eq(videos.visibility, "public"),
          eq(videos.visibility, "unlisted"),
          eq(videos.userId, userId)
        )
      )
    );

  if (results.length === 0) {
    notFound();
  }

  const video = results[0];

  // Show processing/error states for non-ready videos
  if (video.status !== "ready") {
    return (
      <Container paddingY={10}>
        <Stack gap={6}>
          <div className="flex aspect-video w-full max-w-4xl items-center justify-center bg-[var(--mono-100)]">
            <Stack gap={3} align="center">
              {video.status === "processing" && (
                <>
                  <Text size="lg" weight="semibold">
                    Processing video...
                  </Text>
                  <Text tone="muted">
                    Your video is being transcoded. This may take a few minutes
                    depending on the file size.
                  </Text>
                </>
              )}
              {video.status === "uploading" && (
                <>
                  <Text size="lg" weight="semibold">
                    Upload in progress
                  </Text>
                  <Text tone="muted">
                    This video is still being uploaded.
                  </Text>
                </>
              )}
              {video.status === "failed" && (
                <>
                  <Text size="lg" weight="semibold">
                    Processing failed
                  </Text>
                  <Text tone="muted">
                    Something went wrong while processing this video. Please try
                    uploading again.
                  </Text>
                </>
              )}
              <Badge
                tone={
                  video.status === "failed"
                    ? "outline"
                    : "subtle"
                }
              >
                {video.status.charAt(0).toUpperCase() + video.status.slice(1)}
              </Badge>
            </Stack>
          </div>

          <Heading level={3}>{video.title}</Heading>
        </Stack>
      </Container>
    );
  }

  const hlsUrl = video.hlsKey ? getPublicUrl(video.hlsKey) : null;
  const thumbnailUrl = video.thumbnailKey
    ? getPublicUrl(video.thumbnailKey)
    : null;

  return (
    <Container paddingY={6} maxWidth="lg">
      <Stack gap={5}>
        {/* Video player */}
        {hlsUrl ? (
          <VideoPlayer
            hlsUrl={hlsUrl}
            videoId={video.id}
            thumbnailUrl={thumbnailUrl}
          />
        ) : (
          <div className="flex aspect-video w-full items-center justify-center bg-[var(--mono-100)]">
            <Text tone="muted">Video stream not available.</Text>
          </div>
        )}

        {/* Video info */}
        <Stack gap={3}>
          <Heading level={3}>{video.title}</Heading>

          <Cluster justify="between">
            <Cluster gap={3}>
              <Text size="sm" tone="muted">
                {formatViewCount(video.viewCount)}
              </Text>
              <Text size="sm" tone="muted">
                {formatDate(video.createdAt)}
              </Text>
              {video.duration && (
                <Text size="sm" tone="muted">
                  {formatDuration(video.duration)}
                </Text>
              )}
            </Cluster>

            <Cluster gap={2}>
              <Text size="sm" tone="muted">
                {video.likeCount} {video.likeCount === 1 ? "like" : "likes"}
              </Text>
              <Text size="sm" tone="muted">
                {video.commentCount}{" "}
                {video.commentCount === 1 ? "comment" : "comments"}
              </Text>
            </Cluster>
          </Cluster>
        </Stack>

        <Divider />

        {/* Uploader info */}
        <Cluster gap={3}>
          <a href={`/channel/${video.user.id}`}>
            <Avatar
              name={video.user.name || ""}
              src={video.user.image || undefined}
              size="md"
            />
          </a>
          <Stack gap={1}>
            <a href={`/channel/${video.user.id}`}>
              <Text weight="semibold">{video.user.name || "Unknown"}</Text>
            </a>
          </Stack>
        </Cluster>

        {/* Description */}
        {video.description && (
          <>
            <Divider />
            <Text size="sm" className="whitespace-pre-wrap">
              {video.description}
            </Text>
          </>
        )}
      </Stack>
    </Container>
  );
}
