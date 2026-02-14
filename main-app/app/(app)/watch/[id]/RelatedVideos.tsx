"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Stack,
  Text,
  Skeleton,
  Cluster,
  Thumbnail,
  LinkOverlay,
} from "@video/monochrome";
import { Card, CardBody } from "@video/monochrome";

type RelatedVideo = {
  id: string;
  title: string;
  thumbnailUrl: string | null;
  duration: number | null;
  viewCount: number;
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    image: string | null;
  };
};

function formatDuration(seconds: number | null) {
  if (!seconds) return "--:--";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function formatRelativeDate(dateStr: string) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / 86_400_000);

  if (diffDays < 1) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)}mo ago`;
  return `${Math.floor(diffDays / 365)}y ago`;
}

function formatViewCount(count: number) {
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(1).replace(/\.0$/, "")}M views`;
  }
  if (count >= 1_000) {
    return `${(count / 1_000).toFixed(1).replace(/\.0$/, "")}K views`;
  }
  return `${count} views`;
}

export default function RelatedVideos({ videoId }: { videoId: string }) {
  const { data: videos = [], isLoading } = useQuery<RelatedVideo[]>({
    queryKey: ["related", videoId],
    queryFn: async () => {
      const res = await fetch(`/api/videos/${videoId}/related`);
      if (!res.ok) throw new Error("Failed to fetch related videos");
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <Stack gap={3}>
        <Text size="sm" weight="semibold">
          Related videos
        </Text>
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardBody>
              <Cluster gap={3}>
                <div style={{ width: "168px", flexShrink: 0 }}>
                  <Skeleton height={20} />
                </div>
                <Stack gap={1} style={{ flex: 1 }}>
                  <Skeleton height={3} width="full" />
                  <Skeleton height={3} width="3/4" />
                  <Skeleton height={3} width="1/2" />
                </Stack>
              </Cluster>
            </CardBody>
          </Card>
        ))}
      </Stack>
    );
  }

  if (videos.length === 0) {
    return null;
  }

  return (
    <Stack gap={3}>
      <Text size="sm" weight="semibold">
        Related videos
      </Text>
      {videos.map((video) => (
        <LinkOverlay key={video.id} href={`/watch/${video.id}`}>
          <Card>
            <CardBody>
              <Cluster gap={3}>
                <div style={{ width: "168px", flexShrink: 0 }}>
                  <Thumbnail
                    src={video.thumbnailUrl}
                    alt={video.title}
                    fallback={
                      <Text size="xs" tone="muted">
                        No thumbnail
                      </Text>
                    }
                    badge={
                      video.duration
                        ? formatDuration(video.duration)
                        : undefined
                    }
                  />
                </div>
                <Stack gap={1} style={{ flex: 1, minWidth: 0 }}>
                  <Text
                    size="sm"
                    weight="semibold"
                    style={{
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                    }}
                  >
                    {video.title}
                  </Text>
                  {video.user.name && (
                    <Text size="xs" tone="muted">
                      {video.user.name}
                    </Text>
                  )}
                  <Text size="xs" tone="muted">
                    {formatViewCount(video.viewCount)} &middot;{" "}
                    {formatRelativeDate(video.createdAt)}
                  </Text>
                </Stack>
              </Cluster>
            </CardBody>
          </Card>
        </LinkOverlay>
      ))}
    </Stack>
  );
}
