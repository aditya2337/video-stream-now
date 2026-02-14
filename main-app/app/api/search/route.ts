import { auth } from "@/lib/auth";
import { searchVideos } from "@/lib/meilisearch";
import { getPublicUrl } from "@/lib/storage";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q") || "";
  const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 50);
  const offset = parseInt(searchParams.get("offset") || "0");
  const category = searchParams.get("category") || undefined;
  const sort = searchParams.get("sort") || undefined;

  try {
    const results = await searchVideos({
      query,
      limit,
      offset,
      category,
      sort,
    });

    const hits = results.hits.map((hit) => ({
      id: hit.id,
      title: hit.title,
      description: hit.description,
      userId: hit.userId,
      userName: hit.userName,
      duration: hit.duration,
      viewCount: hit.viewCount,
      likeCount: hit.likeCount,
      thumbnailUrl: hit.thumbnailKey ? getPublicUrl(hit.thumbnailKey) : null,
      categories: hit.categories,
      createdAt: new Date(hit.createdAt * 1000).toISOString(),
    }));

    return NextResponse.json({
      hits,
      query: results.query,
      estimatedTotalHits: results.estimatedTotalHits,
      limit: results.limit,
      offset: results.offset,
      hasMore: results.offset + results.limit < (results.estimatedTotalHits ?? 0),
    });
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json(
      { error: "Search service unavailable" },
      { status: 503 }
    );
  }
}
