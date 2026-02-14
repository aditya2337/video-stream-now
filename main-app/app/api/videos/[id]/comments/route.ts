import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { comments, users } from "@/lib/db/schema";
import { asc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

type CommentWithReplies = {
  id: string;
  content: string;
  createdAt: Date;
  parentId: string | null;
  user: {
    id: string;
    name: string | null;
    image: string | null;
  };
  replies: CommentWithReplies[];
};

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: videoId } = await params;

  const { searchParams } = new URL(req.url);
  const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 100);
  const cursor = searchParams.get("cursor") || null;

  // Fetch all comments for this video (top-level + replies)
  // We fetch them all at once and build the tree in memory — this is simpler
  // and more efficient than recursive SQL for typical comment volumes.
  const allComments = await db
    .select({
      id: comments.id,
      content: comments.content,
      createdAt: comments.createdAt,
      parentId: comments.parentId,
      user: {
        id: users.id,
        name: users.name,
        image: users.image,
      },
    })
    .from(comments)
    .innerJoin(users, eq(comments.userId, users.id))
    .where(eq(comments.videoId, videoId))
    .orderBy(asc(comments.createdAt));

  // Build threaded tree: group replies under their parent
  const commentMap = new Map<string, CommentWithReplies>();
  const topLevel: CommentWithReplies[] = [];

  for (const c of allComments) {
    const node: CommentWithReplies = { ...c, replies: [] };
    commentMap.set(c.id, node);
  }

  for (const c of allComments) {
    const node = commentMap.get(c.id)!;
    if (c.parentId && commentMap.has(c.parentId)) {
      commentMap.get(c.parentId)!.replies.push(node);
    } else {
      topLevel.push(node);
    }
  }

  // Cursor-based pagination on top-level comments (sorted by createdAt ASC)
  // Cursor is the id of the last comment in the previous page
  let startIndex = 0;
  if (cursor) {
    const cursorIndex = topLevel.findIndex((c) => c.id === cursor);
    if (cursorIndex !== -1) {
      startIndex = cursorIndex + 1;
    }
  }

  const paginated = topLevel.slice(startIndex, startIndex + limit);
  const hasMore = startIndex + limit < topLevel.length;
  const nextCursor = hasMore ? paginated[paginated.length - 1]?.id ?? null : null;

  return NextResponse.json({
    comments: paginated,
    total: topLevel.length,
    hasMore,
    nextCursor,
  });
}
