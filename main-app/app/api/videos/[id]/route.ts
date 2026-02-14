import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { videos, users } from "@/lib/db/schema";
import { eq, and, or } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getPublicUrl } from "@/lib/storage";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const userId = session.user.id;

  const results = await db
    .select({
      id: videos.id,
      title: videos.title,
      description: videos.description,
      status: videos.status,
      visibility: videos.visibility,
      hlsKey: videos.hlsKey,
      thumbnailKey: videos.thumbnailKey,
      duration: videos.duration,
      viewCount: videos.viewCount,
      likeCount: videos.likeCount,
      commentCount: videos.commentCount,
      createdAt: videos.createdAt,
      user: {
        id: users.id,
        name: users.name,
        image: users.image,
      },
    })
    .from(videos)
    .innerJoin(users, eq(videos.userId, users.id))
    .where(
      and(
        eq(videos.id, id),
        or(
          // Public/unlisted videos are visible to everyone
          eq(videos.visibility, "public"),
          eq(videos.visibility, "unlisted"),
          // Private videos are only visible to the owner
          eq(videos.userId, userId)
        )
      )
    );

  if (results.length === 0) {
    return NextResponse.json({ error: "Video not found" }, { status: 404 });
  }

  const video = results[0];

  return NextResponse.json({
    ...video,
    hlsUrl: video.hlsKey ? getPublicUrl(video.hlsKey) : null,
    thumbnailUrl: video.thumbnailKey
      ? getPublicUrl(video.thumbnailKey)
      : null,
  });
}
