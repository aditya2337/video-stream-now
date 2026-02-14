"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Stack,
  Grid,
  Text,
  Badge,
  Skeleton,
  Button,
  Cluster,
  Modal,
} from "@video/monochrome";
import { Card, CardBody } from "@video/monochrome";
import { deleteVideo } from "@/lib/actions/video";
import Link from "next/link";

type Video = {
  id: string;
  title: string;
  description: string | null;
  status: string;
  visibility: string;
  thumbnailKey: string | null;
  thumbnailUrl: string | null;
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
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<Video | null>(null);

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

  const deleteMutation = useMutation({
    mutationFn: (videoId: string) => deleteVideo(videoId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey] });
      setDeleteTarget(null);
    },
    onError: () => {
      // Keep modal open so the user sees the error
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
    <>
      <Grid columns={3} gap={5}>
        {videos.map((video) => (
          <Link
            key={video.id}
            href={`/watch/${video.id}`}
            className="block no-underline"
          >
            <Card>
              <CardBody>
                <Stack gap={3}>
                  {/* Thumbnail */}
                  <div className="relative flex h-36 w-full items-center justify-center overflow-hidden bg-[var(--mono-100)]">
                    {video.thumbnailUrl ? (
                      <img
                        src={video.thumbnailUrl}
                        alt={video.title}
                        className="h-full w-full object-cover"
                      />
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

                {/* Delete action — only shown on My Videos */}
                {showStatus && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e: React.MouseEvent) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setDeleteTarget(video);
                    }}
                  >
                    Delete
                  </Button>
                )}
              </Stack>
            </CardBody>
          </Card>
          </Link>
        ))}
      </Grid>

      {/* Delete confirmation modal */}
      <Modal
        open={!!deleteTarget}
        onClose={() => {
          if (!deleteMutation.isPending) {
            setDeleteTarget(null);
            deleteMutation.reset();
          }
        }}
        title="Delete video"
        description="This action cannot be undone."
        primaryAction={{
          label: deleteMutation.isPending ? "Deleting..." : "Delete",
          onClick: () => {
            if (deleteTarget && !deleteMutation.isPending) {
              deleteMutation.mutate(deleteTarget.id);
            }
          },
        }}
        secondaryAction={{
          label: "Cancel",
          onClick: () => {
            if (!deleteMutation.isPending) {
              setDeleteTarget(null);
              deleteMutation.reset();
            }
          },
        }}
      >
        <Stack gap={2}>
          <Text>
            Are you sure you want to delete{" "}
            <strong>{deleteTarget?.title}</strong>? All associated files
            (original upload, processed streams, and thumbnail) will be
            permanently removed.
          </Text>
          {deleteMutation.isError && (
            <Text tone="muted">
              Failed to delete video. Please try again.
            </Text>
          )}
        </Stack>
      </Modal>
    </>
  );
}
