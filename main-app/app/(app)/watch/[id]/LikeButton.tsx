"use client";

import { useOptimistic, useState, useTransition } from "react";
import { Button, Text } from "@video/monochrome";
import { toggleLike } from "@/lib/actions/like";

type LikeButtonProps = {
  videoId: string;
  initialLiked: boolean;
  initialCount: number;
};

type LikeState = {
  liked: boolean;
  count: number;
};

export default function LikeButton({
  videoId,
  initialLiked,
  initialCount,
}: LikeButtonProps) {
  const [state, setState] = useState<LikeState>({
    liked: initialLiked,
    count: initialCount,
  });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const [optimistic, setOptimistic] = useOptimistic(
    state,
    (_current: LikeState, action: "toggle") => {
      if (action === "toggle") {
        return {
          liked: !_current.liked,
          count: _current.liked
            ? Math.max(_current.count - 1, 0)
            : _current.count + 1,
        };
      }
      return _current;
    }
  );

  function handleClick() {
    setErrorMsg(null);
    startTransition(async () => {
      setOptimistic("toggle");
      try {
        const result = await toggleLike(videoId);
        // Sync canonical state with server response
        setState((prev) => ({
          liked: result.liked,
          count: result.liked ? prev.count + 1 : Math.max(prev.count - 1, 0),
        }));
      } catch {
        setErrorMsg("Failed to update. Please try again.");
      }
    });
  }

  return (
    <div>
      <Button
        variant={optimistic.liked ? "primary" : "outline"}
        size="sm"
        onClick={handleClick}
        disabled={isPending}
      >
        {optimistic.liked ? "Liked" : "Like"} ({optimistic.count})
      </Button>
      {errorMsg && (
        <Text size="xs" tone="danger" className="mt-1">
          {errorMsg}
        </Text>
      )}
    </div>
  );
}
