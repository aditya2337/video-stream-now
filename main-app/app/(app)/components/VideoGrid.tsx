"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Stack,
  Grid,
  Text,
  Badge,
  Skeleton,
  Button,
  Cluster,
} from "@video/monochrome";
import { Card, CardBody } from "@video/monochrome";
import Link from "next/link";

type Video = {
  id: string;
  title: string;
  description: string | null;
  status: string;
  visibility: string;
  thumbnailKey: string | null;
  duration: number | null;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  createdAt: string;
  user?: {
    id: string;
    name: string | null;
    image: string | null;
  };
};

const statusTone: Record<string, "solid" | "subtle" | "outline"> = {
  ready: "solid",
  processing: "subtle",
  uploading: "subtle",
  failed: "outline",
};

const statusLabel: Record<string, string> = {
  ready: "Ready",
  processing: "Processing",
  uploading: "Uploading",
  failed: "Failed",
};

function formatDuration(seconds: number | null) {
  if (!seconds) return "--:--";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

type VideoGridProps = {
  endpoint?: string;
  queryKey?: string;
  emptyTitle?: string;
  emptyAction?: { label: string; href: string };
  showStatus?: boolean;
};

export default function VideoGrid({
  endpoint = "/api/videos",
  queryKey = "videos",
  emptyTitle = "No videos to show.",
  emptyAction,
  showStatus = false,
}: VideoGridProps) {
  const {
    data: videos = [],
    isLoading,
    error,
  } = useQuery<Video[]>({
    queryKey: [queryKey],
    queryFn: async () => {
      const res = await fetch(endpoint);
      if (!res.ok) throw new Error("Failed to fetch videos");
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <Grid columns={3} gap={5}>
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i}>
            <CardBody>
              <Stack gap={3}>
                <Skeleton className="h-36 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </Stack>
            </CardBody>
          </Card>
        ))}
      </Grid>
    );
  }

  if (error) {
    return (
      <Text tone="muted">Failed to load videos. Please try again later.</Text>
    );
  }

  if (videos.length === 0) {
    return (
      <Stack gap={4}>
        <Text tone="muted">{emptyTitle}</Text>
        {emptyAction && (
          <div>
            <Link href={emptyAction.href}>
              <Button>{emptyAction.label}</Button>
            </Link>
          </div>
        )}
      </Stack>
    );
  }

  return (
    <Grid columns={3} gap={5}>
      {videos.map((video) => (
        <Card key={video.id}>
          <CardBody>
            <Stack gap={3}>
              {/* Thumbnail placeholder */}
              <div className="flex h-36 w-full items-center justify-center bg-[var(--mono-100)]">
                {video.thumbnailKey ? (
                  <Text size="sm" tone="muted">
                    Thumbnail
                  </Text>
                ) : (
                  <Text size="sm" tone="muted">
                    No thumbnail
                  </Text>
                )}
                {video.duration && (
                  <span className="absolute bottom-2 right-2 bg-[var(--mono-900)] px-1.5 py-0.5 text-xs text-[var(--mono-0)]">
                    {formatDuration(video.duration)}
                  </span>
                )}
              </div>

              {/* Video info */}
              <Stack gap={1}>
                <Text size="sm" weight="semibold">
                  {video.title}
                </Text>
                {video.user?.name && (
                  <Text size="xs" tone="muted">
                    {video.user.name}
                  </Text>
                )}
                {showStatus && (
                  <Cluster gap={2}>
                    <Badge tone={statusTone[video.status] || "subtle"}>
                      {statusLabel[video.status] || video.status}
                    </Badge>
                    <Text size="xs" tone="muted">
                      {video.visibility}
                    </Text>
                  </Cluster>
                )}
                <Cluster gap={2}>
                  <Text size="xs" tone="muted">
                    {video.viewCount} views
                  </Text>
                  <Text size="xs" tone="muted">
                    {formatDate(video.createdAt)}
                  </Text>
                </Cluster>
              </Stack>
            </Stack>
          </CardBody>
        </Card>
      ))}
    </Grid>
  );
}
