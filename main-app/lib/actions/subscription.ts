"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { subscriptions } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";

/**
 * Toggle subscription to a channel (another user).
 *
 * If the current user is already subscribed, the subscription is removed.
 * Otherwise a subscription is added. Users cannot subscribe to themselves.
 *
 * Returns `{ subscribed: boolean }` indicating the new state.
 */
export async function toggleSubscription(channelId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  if (!channelId) {
    throw new Error("Channel ID is required");
  }

  const subscriberId = session.user.id;

  if (subscriberId === channelId) {
    throw new Error("You cannot subscribe to yourself");
  }

  // Check if already subscribed
  const existing = await db
    .select()
    .from(subscriptions)
    .where(
      and(
        eq(subscriptions.subscriberId, subscriberId),
        eq(subscriptions.channelId, channelId)
      )
    )
    .then((rows) => rows[0]);

  if (existing) {
    // Unsubscribe
    await db
      .delete(subscriptions)
      .where(
        and(
          eq(subscriptions.subscriberId, subscriberId),
          eq(subscriptions.channelId, channelId)
        )
      );

    return { subscribed: false };
  }

  // Subscribe
  await db.insert(subscriptions).values({ subscriberId, channelId });

  return { subscribed: true };
}
