"use client";

import { useCallback, useState } from "react";
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import {
  Stack,
  Grid,
  Text,
  Badge,
  Skeleton,
  Button,
  Cluster,
  Modal,
  Thumbnail,
  LinkOverlay,
} from "@video/monochrome";
import { Card, CardBody } from "@video/monochrome";
import { deleteVideo, retryProcessing } from "@/lib/actions/video";
import { useIntersectionObserver } from "@/lib/hooks/use-intersection-observer";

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

type PaginatedResponse = {
  data: Video[];
  nextCursor: string | null;
  hasMore: boolean;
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
  /**
   * When the API returns a wrapped object (e.g. `{ videos: [...], nextCursor, hasMore }`),
   * specify the key to extract the video array from. The `nextCursor` and `hasMore`
   * fields are read from the top-level response.
   */
  responseKey?: string;
};

export default function VideoGrid({
  endpoint = "/api/videos",
  queryKey = "videos",
  emptyTitle = "No videos to show.",
  emptyAction,
  showStatus = false,
  responseKey,
}: VideoGridProps) {
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<Video | null>(null);
  const [retryingId, setRetryingId] = useState<string | null>(null);
  const [retryError, setRetryError] = useState<string | null>(null);

  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery<PaginatedResponse>({
    queryKey: [queryKey],
    queryFn: async ({ pageParam }) => {
      const url = new URL(endpoint, window.location.origin);
      if (pageParam) {
        url.searchParams.set("cursor", pageParam as string);
      }
      const res = await fetch(url.toString());
      if (!res.ok) throw new Error("Failed to fetch videos");
      const json = await res.json();

      // If responseKey is specified, extract the video array from the response
      // but keep nextCursor/hasMore from the top level
      if (responseKey) {
        return {
          data: json[responseKey] ?? [],
          nextCursor: json.nextCursor ?? null,
          hasMore: json.hasMore ?? false,
        };
      }
      return json;
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => {
      if (!lastPage.hasMore) return undefined;
      return lastPage.nextCursor ?? undefined;
    },
  });

  const allVideos = data?.pages.flatMap((page) => page.data) ?? [];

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

  const retryMutation = useMutation({
    mutationFn: (videoId: string) => retryProcessing(videoId),
    onMutate: (videoId) => {
      setRetryingId(videoId);
      setRetryError(null);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey] });
      setRetryingId(null);
    },
    onError: (err) => {
      setRetryError(
        err instanceof Error ? err.message : "Failed to retry processing"
      );
      setRetryingId(null);
    },
  });

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const sentinelRef = useIntersectionObserver(
    handleLoadMore,
    !!hasNextPage && !isFetchingNextPage
  );

  if (isLoading) {
    return (
      <Grid columns={{ base: 1, sm: 2, lg: 3 }} gap={5}>
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i}>
            <CardBody>
              <Stack gap={3}>
                <Skeleton height={36} />
                <Skeleton height={4} width="3/4" />
                <Skeleton height={3} width="1/2" />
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

  if (allVideos.length === 0) {
    return (
      <Stack gap={4}>
        <Text tone="muted">{emptyTitle}</Text>
        {emptyAction && (
          <div>
            <LinkOverlay href={emptyAction.href}>
              <Button>{emptyAction.label}</Button>
            </LinkOverlay>
          </div>
        )}
      </Stack>
    );
  }

  return (
    <>
      <Grid columns={{ base: 1, sm: 2, lg: 3 }} gap={5}>
        {allVideos.map((video) => (
          <LinkOverlay key={video.id} href={`/watch/${video.id}`}>
            <Card>
              <CardBody>
                <Stack gap={3}>
                  {/* Thumbnail */}
                  <Thumbnail
                    src={video.thumbnailUrl}
                    alt={video.title}
                    fallback={
                      <Text size="sm" tone="muted">
                        No thumbnail
                      </Text>
                    }
                    badge={video.duration ? formatDuration(video.duration) : undefined}
                  />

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

                {/* Actions — only shown on My Videos */}
                {showStatus && (
                  <Stack gap={2}>
                    <Cluster gap={2}>
                      {video.status === "failed" && (
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={retryMutation.isPending}
                          onClick={(e: React.MouseEvent) => {
                            e.preventDefault();
                            e.stopPropagation();
                            retryMutation.mutate(video.id);
                          }}
                        >
                          {retryingId === video.id ? "Retrying..." : "Retry"}
                        </Button>
                      )}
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
                    </Cluster>
                    {retryError && retryingId === null && video.status === "failed" && (
                      <Text size="xs" tone="muted">
                        {retryError}
                      </Text>
                    )}
                  </Stack>
                )}
              </Stack>
            </CardBody>
          </Card>
          </LinkOverlay>
        ))}
      </Grid>

      {/* Infinite scroll sentinel */}
      <div ref={sentinelRef} />

      {/* Loading indicator for next page */}
      {isFetchingNextPage && (
        <Grid columns={{ base: 1, sm: 2, lg: 3 }} gap={5}>
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardBody>
                <Stack gap={3}>
                  <Skeleton height={36} />
                  <Skeleton height={4} width="3/4" />
                  <Skeleton height={3} width="1/2" />
                </Stack>
              </CardBody>
            </Card>
          ))}
        </Grid>
      )}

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
