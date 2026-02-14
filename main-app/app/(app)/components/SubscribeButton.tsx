"use client";

import { useMutation } from "@tanstack/react-query";
import { Button } from "@video/monochrome";
import { toggleSubscription } from "@/lib/actions/subscription";
import { useState } from "react";

type SubscribeButtonProps = {
  channelId: string;
  initialSubscribed: boolean;
  /** Hide the button when the viewer is the channel owner */
  isOwner: boolean;
};

export default function SubscribeButton({
  channelId,
  initialSubscribed,
  isOwner,
}: SubscribeButtonProps) {
  const [subscribed, setSubscribed] = useState(initialSubscribed);

  const mutation = useMutation({
    mutationFn: () => toggleSubscription(channelId),
    onMutate: () => {
      const prev = subscribed;
      setSubscribed(!subscribed);
      return { prev };
    },
    onError: (_err, _vars, context) => {
      if (context) {
        setSubscribed(context.prev);
      }
    },
  });

  if (isOwner) return null;

  return (
    <Button
      variant={subscribed ? "outline" : "primary"}
      size="sm"
      onClick={() => mutation.mutate()}
      disabled={mutation.isPending}
    >
      {subscribed ? "Subscribed" : "Subscribe"}
    </Button>
  );
}
