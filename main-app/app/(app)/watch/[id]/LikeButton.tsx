"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button, Text, Stack } from "@video/monochrome";
import { toggleLike } from "@/lib/actions/like";

type LikeButtonProps = {
  videoId: string;
  initialLiked: boolean;
  initialCount: number;
};

export default function LikeButton({
  videoId,
  initialLiked,
  initialCount,
}: LikeButtonProps) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () => toggleLike(videoId),
    onMutate: () => {
      setErrorMsg(null);
      // Optimistic update
      const prevLiked = liked;
      const prevCount = count;
      setLiked(!liked);
      setCount(liked ? Math.max(count - 1, 0) : count + 1);
      return { prevLiked, prevCount };
    },
    onError: (_err, _vars, context) => {
      // Rollback on error
      if (context) {
        setLiked(context.prevLiked);
        setCount(context.prevCount);
      }
      setErrorMsg("Failed to update. Please try again.");
    },
    onSuccess: () => {
      setErrorMsg(null);
    },
  });

  return (
    <div>
      <Button
        variant={liked ? "primary" : "outline"}
        size="sm"
        onClick={() => mutation.mutate()}
        disabled={mutation.isPending}
      >
        {liked ? "Liked" : "Like"} ({count})
      </Button>
      {errorMsg && (
        <Text size="xs" tone="danger" className="mt-1">
          {errorMsg}
        </Text>
      )}
    </div>
  );
}
