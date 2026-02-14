import { MeiliSearch } from "meilisearch";

const INDEX_NAME = "videos";

// Singleton Meilisearch client
let client: MeiliSearch | null = null;

function getClient(): MeiliSearch {
  if (!client) {
    const url = process.env.MEILISEARCH_URL;
    if (!url) {
      throw new Error("MEILISEARCH_URL is not set");
    }
    client = new MeiliSearch({
      host: url,
      apiKey: process.env.MEILISEARCH_API_KEY || "",
    });
  }
  return client;
}

export type VideoSearchDocument = {
  id: string;
  title: string;
  description: string;
  userId: string;
  userName: string;
  duration: number;
  viewCount: number;
  likeCount: number;
  thumbnailKey: string;
  categories: string[];
  createdAt: number; // Unix timestamp
};

/**
 * Ensure the videos index exists with the correct settings.
 * Called lazily on first index/search operation.
 */
async function ensureIndex() {
  const ms = getClient();
  try {
    await ms.createIndex(INDEX_NAME, { primaryKey: "id" });
  } catch {
    // Index already exists — ignore
  }

  const idx = ms.index(INDEX_NAME);
  await idx.updateSearchableAttributes([
    "title",
    "description",
    "userName",
  ]);
  await idx.updateFilterableAttributes([
    "userId",
    "categories",
    "createdAt",
  ]);
  await idx.updateSortableAttributes([
    "createdAt",
    "viewCount",
    "likeCount",
  ]);
}

let indexReady = false;

async function getIndex() {
  const ms = getClient();
  if (!indexReady) {
    await ensureIndex();
    indexReady = true;
  }
  return ms.index(INDEX_NAME);
}

/**
 * Add or update a video document in the search index.
 */
export async function indexVideo(doc: VideoSearchDocument) {
  const idx = await getIndex();
  await idx.addDocuments([doc], { primaryKey: "id" });
}

/**
 * Remove a video from the search index.
 */
export async function deleteVideoFromIndex(videoId: string) {
  const idx = await getIndex();
  await idx.deleteDocument(videoId);
}

/**
 * Search videos with optional category filter and sorting.
 */
export async function searchVideos(options: {
  query: string;
  limit?: number;
  offset?: number;
  category?: string;
  sort?: string; // e.g. "createdAt:desc", "viewCount:desc"
}) {
  const idx = await getIndex();

  const filter: string[] = [];
  if (options.category) {
    filter.push(`categories = "${options.category}"`);
  }

  const sort: string[] = [];
  if (options.sort) {
    sort.push(options.sort);
  }

  return idx.search<VideoSearchDocument>(options.query, {
    limit: options.limit || 20,
    offset: options.offset || 0,
    filter: filter.length > 0 ? filter : undefined,
    sort: sort.length > 0 ? sort : undefined,
  });
}
