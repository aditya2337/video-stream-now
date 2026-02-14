"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { videos, categories, videoCategories } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getUploadPresignedUrl, deleteObjects } from "@/lib/storage";
import { enqueueTranscodeJob } from "@/lib/queue";
import { indexVideo, deleteVideoFromIndex } from "@/lib/meilisearch";

export async function createVideo(data: {
  title: string;
  description?: string;
  visibility?: "public" | "unlisted" | "private";
  categoryIds?: string[];
  fileName: string;
  contentType: string;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  if (!data.title.trim()) {
    throw new Error("Title is required");
  }

  if (!data.fileName || !data.contentType) {
    throw new Error("File name and content type are required");
  }

  const allowedTypes = [
    "video/mp4",
    "video/webm",
    "video/quicktime",
    "video/x-msvideo",
    "video/x-matroska",
  ];
  if (!allowedTypes.includes(data.contentType)) {
    throw new Error(
      "Unsupported file type. Allowed: MP4, WebM, MOV, AVI, MKV"
    );
  }

  const videoId = crypto.randomUUID();
  const rawKey = `raw/${videoId}/${data.fileName}`;

  const [video] = await db
    .insert(videos)
    .values({
      id: videoId,
      userId: session.user.id,
      title: data.title.trim(),
      description: data.description?.trim() || null,
      visibility: data.visibility || "public",
      status: "uploading",
      rawKey,
    })
    .returning();

  // Link categories if provided
  if (data.categoryIds && data.categoryIds.length > 0) {
    // Validate that all category IDs exist
    const validCategories = await db
      .select({ id: categories.id })
      .from(categories);
    const validIds = new Set(validCategories.map((c) => c.id));
    const validCategoryIds = data.categoryIds.filter((id) => validIds.has(id));

    if (validCategoryIds.length > 0) {
      await db.insert(videoCategories).values(
        validCategoryIds.map((categoryId) => ({
          videoId,
          categoryId,
        }))
      );
    }
  }

  // Generate presigned PUT URL for direct upload to S3-compatible storage
  const uploadUrl = await getUploadPresignedUrl(rawKey, data.contentType);

  return {
    videoId: video.id,
    uploadUrl,
  };
}

export async function confirmUpload(videoId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  if (!videoId) {
    throw new Error("Video ID is required");
  }

  const video = await db
    .select()
    .from(videos)
    .where(eq(videos.id, videoId))
    .then((rows) => rows[0]);

  if (!video) {
    throw new Error("Video not found");
  }

  if (video.userId !== session.user.id) {
    throw new Error("Unauthorized");
  }

  if (video.status !== "uploading") {
    throw new Error("Video is not in uploading state");
  }

  const [updated] = await db
    .update(videos)
    .set({
      status: "processing",
      updatedAt: new Date(),
    })
    .where(eq(videos.id, videoId))
    .returning();

  // Enqueue processing job for the Go transcoding worker
  await enqueueTranscodeJob({
    videoId,
    rawKey: video.rawKey!,
  });

  return updated;
}

export async function deleteVideo(videoId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const video = await db
    .select()
    .from(videos)
    .where(eq(videos.id, videoId))
    .then((rows) => rows[0]);

  if (!video) {
    throw new Error("Video not found");
  }

  if (video.userId !== session.user.id) {
    throw new Error("Unauthorized");
  }

  await db.delete(videos).where(eq(videos.id, videoId));

  // Delete all associated files from storage (raw, HLS, thumbnail)
  await deleteObjects(video.rawKey, video.hlsKey, video.thumbnailKey);

  // Remove from search index (best-effort — don't fail the delete if search is down)
  try {
    await deleteVideoFromIndex(videoId);
  } catch (err) {
    console.error("Failed to remove video from search index:", err);
  }

  return { success: true };
}

export async function retryProcessing(videoId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  if (!videoId) {
    throw new Error("Video ID is required");
  }

  const video = await db
    .select()
    .from(videos)
    .where(eq(videos.id, videoId))
    .then((rows) => rows[0]);

  if (!video) {
    throw new Error("Video not found");
  }

  if (video.userId !== session.user.id) {
    throw new Error("Unauthorized");
  }

  if (video.status !== "failed") {
    throw new Error("Video is not in failed state");
  }

  if (!video.rawKey) {
    throw new Error(
      "Original upload not found. The video cannot be reprocessed."
    );
  }

  const [updated] = await db
    .update(videos)
    .set({
      status: "processing",
      updatedAt: new Date(),
    })
    .where(eq(videos.id, videoId))
    .returning();

  // Re-enqueue the transcode job
  await enqueueTranscodeJob({
    videoId,
    rawKey: video.rawKey,
  });

  return updated;
}

export async function updateVideo(
  videoId: string,
  data: {
    title?: string;
    description?: string;
    visibility?: "public" | "unlisted" | "private";
    categoryIds?: string[];
  }
) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const video = await db
    .select()
    .from(videos)
    .where(eq(videos.id, videoId))
    .then((rows) => rows[0]);

  if (!video) {
    throw new Error("Video not found");
  }

  if (video.userId !== session.user.id) {
    throw new Error("Unauthorized");
  }

  // Build update fields
  const updateFields: Record<string, unknown> = {
    updatedAt: new Date(),
  };

  if (data.title !== undefined) {
    if (!data.title.trim()) throw new Error("Title is required");
    updateFields.title = data.title.trim();
  }
  if (data.description !== undefined) {
    updateFields.description = data.description.trim() || null;
  }
  if (data.visibility !== undefined) {
    updateFields.visibility = data.visibility;
  }

  const [updated] = await db
    .update(videos)
    .set(updateFields)
    .where(eq(videos.id, videoId))
    .returning();

  // Update category links if provided
  if (data.categoryIds !== undefined) {
    // Remove existing links
    await db
      .delete(videoCategories)
      .where(eq(videoCategories.videoId, videoId));

    // Add new links
    if (data.categoryIds.length > 0) {
      const validCategories = await db
        .select({ id: categories.id })
        .from(categories);
      const validIds = new Set(validCategories.map((c) => c.id));
      const validCategoryIds = data.categoryIds.filter((id) =>
        validIds.has(id)
      );

      if (validCategoryIds.length > 0) {
        await db.insert(videoCategories).values(
          validCategoryIds.map((categoryId) => ({
            videoId,
            categoryId,
          }))
        );
      }
    }
  }

  // Re-index in Meilisearch if the video is ready and public
  if (updated.status === "ready" && updated.visibility === "public") {
    try {
      // Fetch category slugs for the search document
      const cats = await db
        .select({ slug: categories.slug })
        .from(videoCategories)
        .innerJoin(
          categories,
          eq(videoCategories.categoryId, categories.id)
        )
        .where(eq(videoCategories.videoId, videoId));

      await indexVideo({
        id: updated.id,
        title: updated.title,
        description: updated.description || "",
        userId: updated.userId,
        userName: session.user.name || "",
        duration: updated.duration || 0,
        viewCount: updated.viewCount,
        likeCount: updated.likeCount,
        thumbnailKey: updated.thumbnailKey || "",
        categories: cats.map((c) => c.slug),
        createdAt: Math.floor(updated.createdAt.getTime() / 1000),
      });
    } catch (err) {
      console.error("Failed to re-index video in Meilisearch:", err);
    }
  } else if (updated.visibility !== "public") {
    // If made non-public, remove from search index
    try {
      await deleteVideoFromIndex(videoId);
    } catch (err) {
      console.error("Failed to remove video from search index:", err);
    }
  }

  return updated;
}
