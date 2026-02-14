import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { videos, users, likes, subscriptions } from "@/lib/db/schema";
import { eq, and, or, sql } from "drizzle-orm";
import { getPublicUrl } from "@/lib/storage";
import {
  AspectRatio,
  Container,
  Stack,
  Cluster,
  Heading,
  Text,
  Avatar,
  Badge,
  Divider,
  SidebarLayout,
} from "@video/monochrome";
import VideoPlayer from "./VideoPlayer";
import LikeButton from "./LikeButton";
import SubscribeButton from "../../components/SubscribeButton";
import CommentSection from "./CommentSection";
import RelatedVideos from "./RelatedVideos";
import RetryButton from "./RetryButton";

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
  const isOwner = userId === video.userId;

  if (video.status !== "ready") {
    return (
      <Container paddingY={10}>
        <Stack gap={6}>
          <AspectRatio ratio="16/9" background="subtle" center>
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
                    Something went wrong while processing this video.
                    {isOwner
                      ? " You can retry processing or re-upload the video."
                      : " Please check back later."}
                  </Text>
                  {isOwner && <RetryButton videoId={video.id} />}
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
          </AspectRatio>

          <Heading level={3}>{video.title}</Heading>
        </Stack>
      </Container>
    );
  }

  // Fetch like status and subscription status in parallel
  const [likeRow, subRow, subscriberCountResult] = await Promise.all([
    db
      .select()
      .from(likes)
      .where(and(eq(likes.userId, userId), eq(likes.videoId, video.id)))
      .then((rows) => rows[0]),
    db
      .select()
      .from(subscriptions)
      .where(
        and(
          eq(subscriptions.subscriberId, userId),
          eq(subscriptions.channelId, video.user.id)
        )
      )
      .then((rows) => rows[0]),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(subscriptions)
      .where(eq(subscriptions.channelId, video.user.id)),
  ]);

  const isLiked = !!likeRow;
  const isSubscribed = !!subRow;
  const subscriberCount = subscriberCountResult[0]?.count ?? 0;

  const hlsUrl = video.hlsKey ? getPublicUrl(video.hlsKey) : null;
  const thumbnailUrl = video.thumbnailKey
    ? getPublicUrl(video.thumbnailKey)
    : null;

  return (
    <Container paddingY={6} maxWidth="lg">
      <SidebarLayout
        sidebar={<RelatedVideos videoId={video.id} />}
        sidebarWidth={360}
        gap={6}
      >
        {/* Main content */}
        <Stack gap={5}>
          {/* Video player */}
          {hlsUrl ? (
            <VideoPlayer
              hlsUrl={hlsUrl}
              videoId={video.id}
              thumbnailUrl={thumbnailUrl}
            />
          ) : (
            <AspectRatio ratio="16/9" background="subtle" center>
              <Text tone="muted">Video stream not available.</Text>
            </AspectRatio>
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
                <LikeButton
                  videoId={video.id}
                  initialLiked={isLiked}
                  initialCount={video.likeCount}
                />
              </Cluster>
            </Cluster>
          </Stack>

          <Divider />

          {/* Uploader info */}
          <Cluster justify="between">
            <Cluster gap={3}>
              <Link href={`/channel/${video.user.id}`}>
                <Avatar
                  name={video.user.name || ""}
                  src={video.user.image || undefined}
                  size="md"
                />
              </Link>
              <Stack gap={1}>
                <Link href={`/channel/${video.user.id}`}>
                  <Text weight="semibold">{video.user.name || "Unknown"}</Text>
                </Link>
              </Stack>
            </Cluster>

            <SubscribeButton
              channelId={video.user.id}
              initialSubscribed={isSubscribed}
              isOwner={isOwner}
              initialCount={subscriberCount}
            />
          </Cluster>

          {/* Description */}
          {video.description && (
            <>
              <Divider />
              <Text size="sm" whiteSpace="pre-wrap">
                {video.description}
              </Text>
            </>
          )}

          {/* Comments */}
          <Divider />
          <CommentSection
              videoId={video.id}
              currentUserId={userId}
              currentUserName={session.user.name ?? null}
              currentUserImage={session.user.image ?? null}
            />
        </Stack>
      </SidebarLayout>
    </Container>
  );
}
