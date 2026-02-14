"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { videos } from "@/lib/db/schema";
import { eq, sql } from "drizzle-orm";

/**
 * Record a view for a video.
 *
 * Called once per session from the client after the video starts playing.
 * The client is responsible for debouncing — this action simply increments
 * the view count atomically.
 */
export async function recordView(videoId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  if (!videoId) {
    throw new Error("Video ID is required");
  }

  await db
    .update(videos)
    .set({
      viewCount: sql`${videos.viewCount} + 1`,
      updatedAt: new Date(),
    })
    .where(eq(videos.id, videoId));

  return { success: true };
}
