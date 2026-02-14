import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  videos,
  users,
  videoCategories,
  categories,
} from "@/lib/db/schema";
import { and, desc, eq, lt, or, sql } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getPublicUrl } from "@/lib/storage";

/**
 * Cursor format: "createdAt_id" where createdAt is an ISO timestamp.
 * For "trending" and "most-viewed" sorts, cursor-based pagination is not
 * straightforward (the sort key isn't monotonic), so we fall back to
 * offset-based pagination for those sort modes.
 */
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
  const categorySlug = searchParams.get("category") || undefined;
  const sort = searchParams.get("sort") || "recent"; // recent | trending | most-viewed

  // Build WHERE conditions
  const conditions = [
    eq(videos.status, "ready"),
    eq(videos.visibility, "public"),
  ];

  // For "recent" sort, apply cursor-based pagination
  if (sort === "recent" && cursor) {
    const parsed = parseCursor(cursor);
    if (parsed) {
      // Seek past the cursor: rows with earlier createdAt, or same createdAt but smaller id
      conditions.push(
        or(
          lt(videos.createdAt, parsed.createdAt),
          and(eq(videos.createdAt, parsed.createdAt), lt(videos.id, parsed.id))
        )!
      );
    }
  }

  // For non-"recent" sorts, fall back to offset
  const offset =
    sort !== "recent"
      ? parseInt(searchParams.get("offset") || "0")
      : 0;

  const selectFields = {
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
  };

  // If filtering by category, join through video_categories
  let query;
  if (categorySlug) {
    query = db
      .select(selectFields)
      .from(videos)
      .innerJoin(users, eq(videos.userId, users.id))
      .innerJoin(videoCategories, eq(videoCategories.videoId, videos.id))
      .innerJoin(
        categories,
        eq(videoCategories.categoryId, categories.id)
      )
      .where(and(...conditions, eq(categories.slug, categorySlug)));
  } else {
    query = db
      .select(selectFields)
      .from(videos)
      .innerJoin(users, eq(videos.userId, users.id))
      .where(and(...conditions));
  }

  // Apply sort order
  let orderByClause;
  switch (sort) {
    case "trending":
      // Trending: weighted score favoring recent views
      // Simple heuristic: views / (age_in_days + 1)
      orderByClause = desc(
        sql`${videos.viewCount}::float / (EXTRACT(EPOCH FROM (NOW() - ${videos.createdAt})) / 86400 + 1)`
      );
      break;
    case "most-viewed":
      orderByClause = desc(videos.viewCount);
      break;
    case "recent":
    default:
      orderByClause = desc(videos.createdAt);
      break;
  }

  // Fetch limit + 1 to check if there are more results
  const results = await query
    .orderBy(orderByClause)
    .limit(limit + 1)
    .offset(sort !== "recent" ? offset : 0);

  const hasMore = results.length > limit;
  const page = hasMore ? results.slice(0, limit) : results;

  const data = page.map((v) => ({
    ...v,
    thumbnailUrl: v.thumbnailKey ? getPublicUrl(v.thumbnailKey) : null,
  }));

  // Build next cursor / offset for the client
  const lastItem = page[page.length - 1];
  const nextCursor =
    hasMore && sort === "recent" && lastItem
      ? encodeCursor(lastItem.createdAt, lastItem.id)
      : null;
  const nextOffset =
    hasMore && sort !== "recent" ? offset + limit : null;

  return NextResponse.json({
    data,
    nextCursor,
    nextOffset,
    hasMore,
  });
}
