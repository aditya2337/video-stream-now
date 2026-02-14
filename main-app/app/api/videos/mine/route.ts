import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { videos } from "@/lib/db/schema";
import { and, desc, eq, lt, or } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getPublicUrl } from "@/lib/storage";

function parseCursor(cursor: string | null): { createdAt: Date; id: string } | null {
  if (!cursor) return null;
  const separatorIndex = cursor.indexOf("_");
  if (separatorIndex === -1) return null;
  const dateStr = cursor.slice(0, separatorIndex);
  const id = cursor.slice(separatorIndex + 1);
  const createdAt = new Date(dateStr);
  if (isNaN(createdAt.getTime())) return null;
  return { createdAt, id };
}

function encodeCursor(createdAt: Date, id: string): string {
  return `${createdAt.toISOString()}_${id}`;
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 50);
  const cursor = searchParams.get("cursor") || null;

  const conditions = [eq(videos.userId, session.user.id)];

  const parsed = parseCursor(cursor);
  if (parsed) {
    conditions.push(
      or(
        lt(videos.createdAt, parsed.createdAt),
        and(eq(videos.createdAt, parsed.createdAt), lt(videos.id, parsed.id))
      )!
    );
  }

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
    })
    .from(videos)
    .where(and(...conditions))
    .orderBy(desc(videos.createdAt))
    .limit(limit + 1);

  const hasMore = results.length > limit;
  const page = hasMore ? results.slice(0, limit) : results;

  const data = page.map((v) => ({
    ...v,
    thumbnailUrl: v.thumbnailKey ? getPublicUrl(v.thumbnailKey) : null,
  }));

  const lastItem = page[page.length - 1];
  const nextCursor =
    hasMore && lastItem
      ? encodeCursor(lastItem.createdAt, lastItem.id)
      : null;

  return NextResponse.json({
    data,
    nextCursor,
    hasMore,
  });
}
