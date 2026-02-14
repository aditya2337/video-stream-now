import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { videos, users } from "@/lib/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getPublicUrl } from "@/lib/storage";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 50);
  const offset = parseInt(searchParams.get("offset") || "0");

  const results = await db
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
      user: {
        id: users.id,
        name: users.name,
        image: users.image,
      },
    })
    .from(videos)
    .innerJoin(users, eq(videos.userId, users.id))
    .where(
      and(eq(videos.status, "ready"), eq(videos.visibility, "public"))
    )
    .orderBy(desc(videos.createdAt))
    .limit(limit)
    .offset(offset);

  const withUrls = results.map((v) => ({
    ...v,
    thumbnailUrl: v.thumbnailKey ? getPublicUrl(v.thumbnailKey) : null,
  }));

  return NextResponse.json(withUrls);
}
