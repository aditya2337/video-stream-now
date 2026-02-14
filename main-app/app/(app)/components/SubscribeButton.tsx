"use client";

import { useOptimistic, useState, useTransition } from "react";
import { Button, Text, Cluster } from "@video/monochrome";
import { toggleSubscription } from "@/lib/actions/subscription";

type SubscribeButtonProps = {
  channelId: string;
  initialSubscribed: boolean;
  /** Hide the button when the viewer is the channel owner */
  isOwner: boolean;
  /** Optional subscriber count for optimistic display */
  initialCount?: number;
};

type SubscribeState = {
  subscribed: boolean;
  count: number | undefined;
};

export default function SubscribeButton({
  channelId,
  initialSubscribed,
  isOwner,
  initialCount,
}: SubscribeButtonProps) {
  const [state, setState] = useState<SubscribeState>({
    subscribed: initialSubscribed,
    count: initialCount,
  });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const [optimistic, setOptimistic] = useOptimistic(
    state,
    (_current: SubscribeState, action: "toggle") => {
      if (action === "toggle") {
        return {
          subscribed: !_current.subscribed,
          count:
            _current.count !== undefined
              ? _current.subscribed
                ? Math.max(_current.count - 1, 0)
                : _current.count + 1
              : undefined,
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
        const result = await toggleSubscription(channelId);
        // Sync canonical state with server response
        setState((prev) => ({
          subscribed: result.subscribed,
          count:
            prev.count !== undefined
              ? result.subscribed
                ? prev.count + 1
                : Math.max(prev.count - 1, 0)
              : undefined,
        }));
      } catch {
        setErrorMsg("Failed to update subscription. Please try again.");
      }
    });
  }

  if (isOwner) return null;

  return (
    <div>
      <Cluster gap={3} align="center">
        <Button
          variant={optimistic.subscribed ? "outline" : "primary"}
          size="sm"
          onClick={handleClick}
          disabled={isPending}
        >
          {optimistic.subscribed ? "Subscribed" : "Subscribe"}
        </Button>
        {optimistic.count !== undefined && (
          <Text size="xs" tone="muted">
            {optimistic.count}{" "}
            {optimistic.count === 1 ? "subscriber" : "subscribers"}
          </Text>
        )}
      </Cluster>
      {errorMsg && (
        <Text size="xs" tone="danger" className="mt-1">
          {errorMsg}
        </Text>
      )}
    </div>
  );
}
