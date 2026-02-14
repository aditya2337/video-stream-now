"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Text, Stack } from "@video/monochrome";
import { retryProcessing } from "@/lib/actions/video";

export default function RetryButton({ videoId }: { videoId: string }) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRetry() {
    setIsPending(true);
    setError(null);
    try {
      await retryProcessing(videoId);
      // Refresh the page to show the new "processing" state
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to retry processing"
      );
    } finally {
      setIsPending(false);
    }
  }

  return (
    <Stack gap={2} align="center">
      <Button
        variant="primary"
        size="sm"
        disabled={isPending}
        onClick={handleRetry}
      >
        {isPending ? "Retrying..." : "Retry Processing"}
      </Button>
      {error && (
        <Text size="xs" tone="muted">
          {error}
        </Text>
      )}
    </Stack>
  );
}
