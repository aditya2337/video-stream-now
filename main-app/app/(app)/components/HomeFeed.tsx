"use client";

import { useCallback, useState } from "react";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import {
  Stack,
  Grid,
  Text,
  Skeleton,
  Cluster,
  Thumbnail,
  LinkOverlay,
  Select,
  Button,
} from "@video/monochrome";
import { Card, CardBody } from "@video/monochrome";
import { Tabs } from "@video/monochrome";
import { useIntersectionObserver } from "@/lib/hooks/use-intersection-observer";

type Category = {
  id: string;
  name: string;
  slug: string;
};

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

type FeedPage = {
  data: Video[];
  nextCursor: string | null;
  nextOffset: number | null;
  hasMore: boolean;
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

const sortOptions = [
  { value: "recent", label: "Most Recent" },
  { value: "trending", label: "Trending" },
  { value: "most-viewed", label: "Most Viewed" },
];

export default function HomeFeed() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [sort, setSort] = useState("recent");

  // Fetch categories for filter tabs
  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await fetch("/api/categories");
      if (!res.ok) throw new Error("Failed to fetch categories");
      return res.json();
    },
  });

  // Build category tabs
  const categoryTabs = [
    { value: "all", label: "All" },
    ...categories.map((c) => ({ value: c.slug, label: c.name })),
  ];

  // Fetch videos with infinite scroll
  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery<FeedPage>({
    queryKey: ["feed", activeCategory, sort],
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams();
      if (activeCategory !== "all") params.set("category", activeCategory);
      if (sort !== "recent") params.set("sort", sort);

      // Use cursor for "recent" sort, offset for others
      if (sort === "recent" && pageParam) {
        params.set("cursor", pageParam as string);
      } else if (sort !== "recent" && pageParam) {
        params.set("offset", String(pageParam));
      }

      const qs = params.toString();
      const url = qs ? `/api/videos?${qs}` : "/api/videos";
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch videos");
      return res.json();
    },
    initialPageParam: null as string | number | null,
    getNextPageParam: (lastPage) => {
      if (!lastPage.hasMore) return undefined;
      // For "recent" sort, use cursor; for others, use offset
      return lastPage.nextCursor ?? lastPage.nextOffset ?? undefined;
    },
  });

  const allVideos = data?.pages.flatMap((page) => page.data) ?? [];

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const sentinelRef = useIntersectionObserver(
    handleLoadMore,
    !!hasNextPage && !isFetchingNextPage
  );

  return (
    <Stack gap={5}>
      {/* Filters row: category tabs + sort selector */}
      <Cluster justify="between" align="start" gap={4} wrap={false}>
        <div style={{ flex: "1 1 auto", minWidth: 0, overflowX: "auto" }}>
          <Tabs
            tabs={categoryTabs}
            active={activeCategory}
            onChange={setActiveCategory}
            wrap
          />
        </div>
        <div style={{ flexShrink: 0, width: "160px" }}>
          <Select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort order"
          >
            {sortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
        </div>
      </Cluster>

      {/* Video grid */}
      {isLoading ? (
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
      ) : error ? (
        <Text tone="muted">
          Failed to load videos. Please try again later.
        </Text>
      ) : allVideos.length === 0 ? (
        <Text tone="muted">
          {activeCategory !== "all"
            ? "No videos in this category yet."
            : "Nothing here yet. Be the first to upload a video!"}
        </Text>
      ) : (
        <>
          <Grid columns={{ base: 1, sm: 2, lg: 3 }} gap={5}>
            {allVideos.map((video) => (
              <LinkOverlay key={video.id} href={`/watch/${video.id}`}>
                <Card>
                  <CardBody>
                    <Stack gap={3}>
                      <Thumbnail
                        src={video.thumbnailUrl}
                        alt={video.title}
                        fallback={
                          <Text size="sm" tone="muted">
                            No thumbnail
                          </Text>
                        }
                        badge={
                          video.duration
                            ? formatDuration(video.duration)
                            : undefined
                        }
                      />
                      <Stack gap={1}>
                        <Text size="sm" weight="semibold">
                          {video.title}
                        </Text>
                        {video.user?.name && (
                          <Text size="xs" tone="muted">
                            {video.user.name}
                          </Text>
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
        </>
      )}
    </Stack>
  );
}
