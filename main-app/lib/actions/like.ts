"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { likes, videos } from "@/lib/db/schema";
import { and, eq, sql } from "drizzle-orm";

/**
 * Toggle like on a video.
 *
 * If the current user has already liked the video, the like is removed and the
 * video's likeCount is decremented. Otherwise a like is added and the count is
 * incremented.
 *
 * Returns `{ liked: boolean }` indicating the new state.
 */
export async function toggleLike(videoId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  if (!videoId) {
    throw new Error("Video ID is required");
  }

  const userId = session.user.id;

  // Check if the user already liked this video
  const existing = await db
    .select()
    .from(likes)
    .where(and(eq(likes.userId, userId), eq(likes.videoId, videoId)))
    .then((rows) => rows[0]);

  if (existing) {
    // Unlike — remove the like and decrement counter
    await db
      .delete(likes)
      .where(and(eq(likes.userId, userId), eq(likes.videoId, videoId)));

    await db
      .update(videos)
      .set({
        likeCount: sql`GREATEST(${videos.likeCount} - 1, 0)`,
        updatedAt: new Date(),
      })
      .where(eq(videos.id, videoId));

    return { liked: false };
  }

  // Like — insert the like and increment counter
  await db.insert(likes).values({ userId, videoId });

  await db
    .update(videos)
    .set({
      likeCount: sql`${videos.likeCount} + 1`,
      updatedAt: new Date(),
    })
    .where(eq(videos.id, videoId));

  return { liked: true };
}
