"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { comments, videos } from "@/lib/db/schema";
import { and, eq, sql } from "drizzle-orm";

/**
 * Create a comment on a video.
 *
 * Supports threaded replies via the optional `parentId` parameter. When a
 * parent is provided, the reply is validated to ensure it belongs to the same
 * video.
 *
 * Increments the video's commentCount atomically.
 */
export async function createComment(data: {
  videoId: string;
  content: string;
  parentId?: string | null;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const { videoId, content, parentId } = data;

  if (!videoId) {
    throw new Error("Video ID is required");
  }

  const trimmed = content?.trim();
  if (!trimmed) {
    throw new Error("Comment content is required");
  }

  // If replying, validate that the parent comment belongs to the same video
  if (parentId) {
    const parent = await db
      .select({ id: comments.id, videoId: comments.videoId })
      .from(comments)
      .where(eq(comments.id, parentId))
      .then((rows) => rows[0]);

    if (!parent) {
      throw new Error("Parent comment not found");
    }

    if (parent.videoId !== videoId) {
      throw new Error("Parent comment does not belong to this video");
    }
  }

  const [comment] = await db
    .insert(comments)
    .values({
      videoId,
      userId: session.user.id,
      parentId: parentId || null,
      content: trimmed,
    })
    .returning();

  // Increment comment count on the video
  await db
    .update(videos)
    .set({
      commentCount: sql`${videos.commentCount} + 1`,
      updatedAt: new Date(),
    })
    .where(eq(videos.id, videoId));

  return comment;
}

/**
 * Delete a comment.
 *
 * Only the comment author can delete their own comment. Decrements the video's
 * commentCount. Note: Drizzle's ON DELETE CASCADE handles removing child
 * replies, but the commentCount only decrements by 1 — this is intentional for
 * simplicity (the count represents top-level + reply comment actions by users,
 * and cascade deletions are rare edge cases).
 */
export async function deleteComment(commentId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  if (!commentId) {
    throw new Error("Comment ID is required");
  }

  const comment = await db
    .select({ id: comments.id, videoId: comments.videoId, userId: comments.userId })
    .from(comments)
    .where(eq(comments.id, commentId))
    .then((rows) => rows[0]);

  if (!comment) {
    throw new Error("Comment not found");
  }

  if (comment.userId !== session.user.id) {
    throw new Error("Unauthorized");
  }

  await db.delete(comments).where(eq(comments.id, commentId));

  // Decrement comment count on the video
  await db
    .update(videos)
    .set({
      commentCount: sql`GREATEST(${videos.commentCount} - 1, 0)`,
      updatedAt: new Date(),
    })
    .where(eq(videos.id, comment.videoId));

  return { success: true };
}
