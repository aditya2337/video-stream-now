import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users, videos, subscriptions } from "@/lib/db/schema";
import { and, desc, eq, sql } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getPublicUrl } from "@/lib/storage";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: channelId } = await params;
  const currentUserId = session.user.id;

  // Fetch channel user
  const channelUser = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      image: users.image,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.id, channelId))
    .then((rows) => rows[0]);

  if (!channelUser) {
    return NextResponse.json({ error: "Channel not found" }, { status: 404 });
  }

  // Get subscriber count
  const [{ count: subscriberCount }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(subscriptions)
    .where(eq(subscriptions.channelId, channelId));

  // Check if current user is subscribed
  const sub = await db
    .select()
    .from(subscriptions)
    .where(
      and(
        eq(subscriptions.subscriberId, currentUserId),
        eq(subscriptions.channelId, channelId)
      )
    )
    .then((rows) => rows[0]);

  const isSubscribed = !!sub;

  // Fetch channel's public ready videos
  const { searchParams } = new URL(req.url);
  const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 50);
  const offset = parseInt(searchParams.get("offset") || "0");

  const channelVideos = await db
    .select({
      id: videos.id,
      title: videos.title,
      description: videos.description,
      status: videos.status,
      visibility: videos.visibility,
      thumbnailKey: videos.thumbnailKey,
      duration: videos.duration,
      viewCount: videos.viewCount,
      likeCount: videos.likeCount,
      commentCount: videos.commentCount,
      createdAt: videos.createdAt,
    })
    .from(videos)
    .where(
      and(
        eq(videos.userId, channelId),
        eq(videos.status, "ready"),
        eq(videos.visibility, "public")
      )
    )
    .orderBy(desc(videos.createdAt))
    .limit(limit)
    .offset(offset);

  const videosWithUrls = channelVideos.map((v) => ({
    ...v,
    thumbnailUrl: v.thumbnailKey ? getPublicUrl(v.thumbnailKey) : null,
    user: {
      id: channelUser.id,
      name: channelUser.name,
      image: channelUser.image,
    },
  }));

  return NextResponse.json({
    channel: {
      id: channelUser.id,
      name: channelUser.name,
      image: channelUser.image,
      createdAt: channelUser.createdAt,
    },
    subscriberCount,
    isSubscribed,
    isOwner: currentUserId === channelId,
    videos: videosWithUrls,
  });
}
