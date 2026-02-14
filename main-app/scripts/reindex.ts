import { config } from "dotenv";
// Must load env before any other imports that read process.env at module scope
config({ path: ".env.local" });

async function reindex() {
  // Dynamic imports so dotenv has already loaded by the time these modules read process.env
  const { db } = await import("../lib/db");
  const { videos, users, videoCategories, categories } = await import("../lib/db/schema");
  const { and, eq, inArray } = await import("drizzle-orm");
  const { indexVideo } = await import("../lib/meilisearch");

  console.log("Fetching all public+ready videos...");

  const allVideos = await db
    .select({
      id: videos.id,
      title: videos.title,
      description: videos.description,
      userId: videos.userId,
      userName: users.name,
      duration: videos.duration,
      viewCount: videos.viewCount,
      likeCount: videos.likeCount,
      thumbnailKey: videos.thumbnailKey,
      createdAt: videos.createdAt,
    })
    .from(videos)
    .innerJoin(users, eq(videos.userId, users.id))
    .where(and(eq(videos.status, "ready"), eq(videos.visibility, "public")));

  console.log(`Found ${allVideos.length} videos to index.`);

  if (allVideos.length === 0) {
    console.log("Nothing to index.");
    process.exit(0);
  }

  // Fetch categories for all videos
  const videoIds = allVideos.map((v) => v.id);
  const videoCats = await db
    .select({
      videoId: videoCategories.videoId,
      categorySlug: categories.slug,
    })
    .from(videoCategories)
    .innerJoin(categories, eq(videoCategories.categoryId, categories.id))
    .where(inArray(videoCategories.videoId, videoIds));

  const catsByVideo = new Map<string, string[]>();
  for (const vc of videoCats) {
    const existing = catsByVideo.get(vc.videoId) || [];
    existing.push(vc.categorySlug);
    catsByVideo.set(vc.videoId, existing);
  }

  let indexed = 0;
  for (const v of allVideos) {
    const doc = {
      id: v.id,
      title: v.title,
      description: v.description || "",
      userId: v.userId,
      userName: v.userName || "",
      duration: v.duration || 0,
      viewCount: v.viewCount,
      likeCount: v.likeCount,
      thumbnailKey: v.thumbnailKey || "",
      categories: catsByVideo.get(v.id) || [],
      createdAt: Math.floor(v.createdAt.getTime() / 1000),
    };

    try {
      await indexVideo(doc);
      indexed++;
      console.log(`  Indexed: ${v.title} (${v.id})`);
    } catch (err) {
      console.error(`  FAILED: ${v.id}: ${err}`);
    }
  }

  console.log(`\nDone! Indexed ${indexed}/${allVideos.length} videos.`);
  process.exit(0);
}

reindex().catch((err) => {
  console.error("Reindex failed:", err);
  process.exit(1);
});
