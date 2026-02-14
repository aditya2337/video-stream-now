"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button, Cluster, Text } from "@video/monochrome";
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

  const mutation = useMutation({
    mutationFn: () => toggleLike(videoId),
    onMutate: () => {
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
    },
  });

  return (
    <Button
      variant={liked ? "primary" : "outline"}
      size="sm"
      onClick={() => mutation.mutate()}
      disabled={mutation.isPending}
    >
      {liked ? "Liked" : "Like"} ({count})
    </Button>
  );
}
