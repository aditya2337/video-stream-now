"use client";

import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  Stack,
  Grid,
  Text,
  Skeleton,
  Cluster,
  Thumbnail,
  LinkOverlay,
} from "@video/monochrome";
import { Card, CardBody } from "@video/monochrome";

type SearchHit = {
  id: string;
  title: string;
  description: string | null;
  userId: string;
  userName: string;
  duration: number | null;
  viewCount: number;
  likeCount: number;
  thumbnailUrl: string | null;
  categories: string[];
  createdAt: string;
};

type SearchResponse = {
  hits: SearchHit[];
  query: string;
  estimatedTotalHits: number;
  limit: number;
  offset: number;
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

export default function SearchResults() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";

  const { data, isLoading, error } = useQuery<SearchResponse>({
    queryKey: ["search", query],
    queryFn: async () => {
      const res = await fetch(
        `/api/search?q=${encodeURIComponent(query)}&limit=20`
      );
      if (!res.ok) throw new Error("Search failed");
      return res.json();
    },
    enabled: !!query,
  });

  if (!query) {
    return <Text tone="muted">Enter a search term to find videos.</Text>;
  }

  if (isLoading) {
    return (
      <Grid columns={3} gap={5}>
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
      <Text tone="muted">
        Search is currently unavailable. Please try again later.
      </Text>
    );
  }

  if (!data || data.hits.length === 0) {
    return (
      <Text tone="muted">
        No results found for &ldquo;{query}&rdquo;. Try a different search term.
      </Text>
    );
  }

  return (
    <Stack gap={4}>
      <Text size="sm" tone="muted">
        {data.estimatedTotalHits} result{data.estimatedTotalHits !== 1 ? "s" : ""}{" "}
        for &ldquo;{data.query}&rdquo;
      </Text>
      <Grid columns={3} gap={5}>
        {data.hits.map((hit) => (
          <LinkOverlay key={hit.id} href={`/watch/${hit.id}`}>
            <Card>
              <CardBody>
                <Stack gap={3}>
                  <Thumbnail
                    src={hit.thumbnailUrl}
                    alt={hit.title}
                    fallback={
                      <Text size="sm" tone="muted">
                        No thumbnail
                      </Text>
                    }
                    badge={
                      hit.duration ? formatDuration(hit.duration) : undefined
                    }
                  />
                  <Stack gap={1}>
                    <Text size="sm" weight="semibold">
                      {hit.title}
                    </Text>
                    {hit.userName && (
                      <Text size="xs" tone="muted">
                        {hit.userName}
                      </Text>
                    )}
                    <Cluster gap={2}>
                      <Text size="xs" tone="muted">
                        {hit.viewCount} views
                      </Text>
                      <Text size="xs" tone="muted">
                        {formatDate(hit.createdAt)}
                      </Text>
                    </Cluster>
                  </Stack>
                </Stack>
              </CardBody>
            </Card>
          </LinkOverlay>
        ))}
      </Grid>
    </Stack>
  );
}
