"use client";

import { useMutation } from "@tanstack/react-query";
import { Button, Text, Cluster } from "@video/monochrome";
import { toggleSubscription } from "@/lib/actions/subscription";
import { useState } from "react";

type SubscribeButtonProps = {
  channelId: string;
  initialSubscribed: boolean;
  /** Hide the button when the viewer is the channel owner */
  isOwner: boolean;
  /** Optional subscriber count for optimistic display */
  initialCount?: number;
};

export default function SubscribeButton({
  channelId,
  initialSubscribed,
  isOwner,
  initialCount,
}: SubscribeButtonProps) {
  const [subscribed, setSubscribed] = useState(initialSubscribed);
  const [count, setCount] = useState(initialCount);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () => toggleSubscription(channelId),
    onMutate: () => {
      setErrorMsg(null);
      const prev = subscribed;
      const prevCount = count;
      setSubscribed(!subscribed);
      if (count !== undefined) {
        setCount(subscribed ? Math.max(count - 1, 0) : count + 1);
      }
      return { prev, prevCount };
    },
    onError: (_err, _vars, context) => {
      if (context) {
        setSubscribed(context.prev);
        setCount(context.prevCount);
      }
      setErrorMsg("Failed to update subscription. Please try again.");
    },
    onSuccess: () => {
      // Clear any previous error
      setErrorMsg(null);
    },
  });

  if (isOwner) return null;

  return (
    <div>
      <Cluster gap={3} align="center">
        <Button
          variant={subscribed ? "outline" : "primary"}
          size="sm"
          onClick={() => mutation.mutate()}
          disabled={mutation.isPending}
        >
          {subscribed ? "Subscribed" : "Subscribe"}
        </Button>
        {count !== undefined && (
          <Text size="xs" tone="muted">
            {count} {count === 1 ? "subscriber" : "subscribers"}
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
