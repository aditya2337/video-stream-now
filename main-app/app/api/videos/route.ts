import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  videos,
  users,
  videoCategories,
  categories,
} from "@/lib/db/schema";
import { and, desc, eq, sql } from "drizzle-orm";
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
  const categorySlug = searchParams.get("category") || undefined;
  const sort = searchParams.get("sort") || "recent"; // recent | trending | most-viewed

  // Build WHERE conditions
  const conditions = [
    eq(videos.status, "ready"),
    eq(videos.visibility, "public"),
  ];

  // If filtering by category, join through video_categories
  let query;
  if (categorySlug) {
    query = db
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
      .innerJoin(videoCategories, eq(videoCategories.videoId, videos.id))
      .innerJoin(
        categories,
        eq(videoCategories.categoryId, categories.id)
      )
      .where(and(...conditions, eq(categories.slug, categorySlug)));
  } else {
    query = db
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

  const results = await query
    .orderBy(orderByClause)
    .limit(limit)
    .offset(offset);

  const withUrls = results.map((v) => ({
    ...v,
    thumbnailUrl: v.thumbnailKey ? getPublicUrl(v.thumbnailKey) : null,
  }));

  return NextResponse.json(withUrls);
}
