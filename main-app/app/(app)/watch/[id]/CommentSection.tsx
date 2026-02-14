"use client";

import { useCallback, useOptimistic, useState, useTransition } from "react";
import Link from "next/link";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import {
  Stack,
  Text,
  Button,
  Textarea,
  Avatar,
  Cluster,
  Skeleton,
  Divider,
} from "@video/monochrome";
import { createComment, deleteComment } from "@/lib/actions/comment";

type CommentUser = {
  id: string;
  name: string | null;
  image: string | null;
};

type Comment = {
  id: string;
  content: string;
  createdAt: string;
  parentId: string | null;
  user: CommentUser;
  replies: Comment[];
};

type CommentsPage = {
  comments: Comment[];
  total: number;
  hasMore: boolean;
  nextCursor: string | null;
};

type CommentSectionProps = {
  videoId: string;
  currentUserId: string;
  currentUserName: string | null;
  currentUserImage: string | null;
};

type OptimisticState = {
  pendingComments: Comment[];
  deletingIds: Set<string>;
};

type OptimisticAction =
  | { type: "add"; comment: Comment }
  | { type: "delete"; commentId: string }
  | { type: "clear-pending"; tempId: string };

function optimisticReducer(
  state: OptimisticState,
  action: OptimisticAction
): OptimisticState {
  switch (action.type) {
    case "add":
      return {
        ...state,
        pendingComments: [action.comment, ...state.pendingComments],
      };
    case "delete":
      return {
        ...state,
        deletingIds: new Set([...state.deletingIds, action.commentId]),
      };
    case "clear-pending":
      return {
        ...state,
        pendingComments: state.pendingComments.filter(
          (c) => c.id !== action.tempId
        ),
      };
    default:
      return state;
  }
}

function formatRelativeDate(dateStr: string) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60_000);
  const diffHours = Math.floor(diffMs / 3_600_000);
  const diffDays = Math.floor(diffMs / 86_400_000);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 30) return `${diffDays}d ago`;
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// --- Comment Form ---

function CommentForm({
  videoId,
  parentId,
  onSuccess,
  onCancel,
  placeholder = "Add a comment...",
  autoFocus = false,
  currentUser,
  dispatchOptimistic,
}: {
  videoId: string;
  parentId?: string | null;
  onSuccess?: () => void;
  onCancel?: () => void;
  placeholder?: string;
  autoFocus?: boolean;
  currentUser: CommentUser;
  dispatchOptimistic: (action: OptimisticAction) => void;
}) {
  const [content, setContent] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const queryClient = useQueryClient();

  const handleSubmit = (e: React.SubmitEvent) => {
    e.preventDefault();
    const text = content.trim();
    if (!text || isPending) return;

    setErrorMsg(null);
    const tempId = `optimistic-${Date.now()}-${Math.random()}`;

    // Clear the input immediately for snappy UX
    setContent("");

    startTransition(async () => {
      // Show the comment optimistically
      dispatchOptimistic({
        type: "add",
        comment: {
          id: tempId,
          content: text,
          createdAt: new Date().toISOString(),
          parentId: parentId ?? null,
          user: currentUser,
          replies: [],
        },
      });

      try {
        await createComment({ videoId, content: text, parentId });
        // Invalidate to fetch the real comment from the server
        await queryClient.invalidateQueries({
          queryKey: ["comments", videoId],
        });
        onSuccess?.();
      } catch {
        // Restore the input text so the user doesn't lose their work
        setContent(text);
        setErrorMsg("Failed to post comment. Please try again.");
      }
    });
  };

  return (
    <form action={() => {}} onSubmit={handleSubmit}>
      <Stack gap={2}>
        <Textarea
          label=""
          placeholder={placeholder}
          value={content}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            setContent(e.target.value)
          }
          autoFocus={autoFocus}
        />
        <Cluster gap={2} justify="end">
          {onCancel && (
            <Button variant="ghost" size="sm" onClick={onCancel} type="button">
              Cancel
            </Button>
          )}
          <Button
            size="sm"
            type="submit"
            disabled={!content.trim() || isPending}
          >
            {isPending ? "Posting..." : parentId ? "Reply" : "Comment"}
          </Button>
        </Cluster>
        {errorMsg && (
          <Text size="xs" tone="danger">
            {errorMsg}
          </Text>
        )}
      </Stack>
    </form>
  );
}

// --- Single Comment ---

function CommentItem({
  comment,
  videoId,
  currentUserId,
  currentUser,
  dispatchOptimistic,
  isDeleting,
  depth = 0,
}: {
  comment: Comment;
  videoId: string;
  currentUserId: string;
  currentUser: CommentUser;
  dispatchOptimistic: (action: OptimisticAction) => void;
  isDeleting: boolean;
  depth?: number;
}) {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeletePending, startDeleteTransition] = useTransition();
  const queryClient = useQueryClient();

  const isOwner = comment.user.id === currentUserId;
  const maxDepth = 2;
  const indentStyle =
    depth > 0
      ? { marginLeft: `${Math.min(depth, maxDepth) * 24}px` }
      : undefined;
  const isPending = comment.id.startsWith("optimistic-");

  function handleDelete() {
    setDeleteError(null);
    startDeleteTransition(async () => {
      dispatchOptimistic({ type: "delete", commentId: comment.id });
      try {
        await deleteComment(comment.id);
        await queryClient.invalidateQueries({
          queryKey: ["comments", videoId],
        });
      } catch {
        setDeleteError("Failed to delete. Please try again.");
      }
    });
  }

  if (isDeleting) return null;

  return (
    <div style={{ ...indentStyle, opacity: isPending ? 0.6 : 1 }}>
      <Stack gap={2}>
        <Cluster gap={2}>
          <Link href={`/channel/${comment.user.id}`}>
            <Avatar
              name={comment.user.name || ""}
              src={comment.user.image || undefined}
              size="sm"
            />
          </Link>
          <Stack gap={1} style={{ flex: 1 }}>
            <Cluster gap={2}>
              <Link href={`/channel/${comment.user.id}`}>
                <Text size="sm" weight="semibold">
                  {comment.user.name || "Unknown"}
                </Text>
              </Link>
              <Text size="xs" tone="muted">
                {isPending ? "just now" : formatRelativeDate(comment.createdAt)}
              </Text>
            </Cluster>
            <Text size="sm">{comment.content}</Text>
            <Cluster gap={2}>
              {!isPending && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowReplyForm(!showReplyForm)}
                >
                  Reply
                </Button>
              )}
              {isOwner && !isPending && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleDelete}
                  disabled={isDeletePending}
                >
                  {isDeletePending ? "Deleting..." : "Delete"}
                </Button>
              )}
            </Cluster>
            {deleteError && (
              <Text size="xs" tone="danger">
                {deleteError}
              </Text>
            )}
          </Stack>
        </Cluster>

        {showReplyForm && (
          <div style={{ marginLeft: "40px" }}>
            <CommentForm
              videoId={videoId}
              parentId={comment.id}
              placeholder="Write a reply..."
              autoFocus
              currentUser={currentUser}
              dispatchOptimistic={dispatchOptimistic}
              onSuccess={() => setShowReplyForm(false)}
              onCancel={() => setShowReplyForm(false)}
            />
          </div>
        )}

        {/* Nested replies */}
        {comment.replies.length > 0 && (
          <Stack gap={3}>
            {comment.replies.map((reply) => (
              <CommentItem
                key={reply.id}
                comment={reply}
                videoId={videoId}
                currentUserId={currentUserId}
                currentUser={currentUser}
                dispatchOptimistic={dispatchOptimistic}
                isDeleting={false}
                depth={depth + 1}
              />
            ))}
          </Stack>
        )}
      </Stack>
    </div>
  );
}

// --- Main Comment Section ---

export default function CommentSection({
  videoId,
  currentUserId,
  currentUserName,
  currentUserImage,
}: CommentSectionProps) {
  const currentUser: CommentUser = {
    id: currentUserId,
    name: currentUserName,
    image: currentUserImage,
  };

  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery<CommentsPage>({
    queryKey: ["comments", videoId],
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams();
      if (pageParam) {
        params.set("cursor", pageParam as string);
      }
      const res = await fetch(
        `/api/videos/${videoId}/comments?${params.toString()}`
      );
      if (!res.ok) throw new Error("Failed to fetch comments");
      return res.json();
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => {
      if (!lastPage.hasMore) return undefined;
      return lastPage.nextCursor ?? undefined;
    },
  });

  const serverComments = data?.pages.flatMap((page) => page.comments) ?? [];
  const totalComments = data?.pages[0]?.total ?? 0;

  // Optimistic layer on top of server data
  const [optimistic, dispatchOptimistic] = useOptimistic<
    OptimisticState,
    OptimisticAction
  >(
    { pendingComments: [], deletingIds: new Set<string>() },
    optimisticReducer
  );

  // Merge: pending top-level comments at top, filter out deleting ones
  const topLevelPending = optimistic.pendingComments.filter(
    (c) => !c.parentId
  );
  const visibleComments = [
    ...topLevelPending,
    ...serverComments.filter((c) => !optimistic.deletingIds.has(c.id)),
  ];

  // For reply optimistic comments, inject them into their parent's replies
  const pendingRepliesByParent = new Map<string, Comment[]>();
  for (const c of optimistic.pendingComments) {
    if (c.parentId) {
      const existing = pendingRepliesByParent.get(c.parentId) ?? [];
      existing.push(c);
      pendingRepliesByParent.set(c.parentId, existing);
    }
  }

  // Augment comments with optimistic replies
  function augmentWithOptimisticReplies(comment: Comment): Comment {
    const optimisticReplies = pendingRepliesByParent.get(comment.id) ?? [];
    const filteredReplies = comment.replies
      .filter((r) => !optimistic.deletingIds.has(r.id))
      .map(augmentWithOptimisticReplies);
    return {
      ...comment,
      replies: [...optimisticReplies, ...filteredReplies],
    };
  }

  const displayComments = visibleComments.map(augmentWithOptimisticReplies);

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <Stack gap={4}>
      <Text size="lg" weight="semibold">
        Comments {data ? `(${totalComments})` : ""}
      </Text>

      {/* New comment form */}
      <CommentForm
        videoId={videoId}
        currentUser={currentUser}
        dispatchOptimistic={dispatchOptimistic}
      />

      <Divider />

      {/* Comments list */}
      {isLoading && (
        <Stack gap={3}>
          {Array.from({ length: 3 }).map((_, i) => (
            <Cluster gap={2} key={i}>
              <Skeleton variant="circular" size={8} />
              <Stack gap={1} style={{ flex: 1 }}>
                <Skeleton height={3} width="1/4" />
                <Skeleton height={4} width="3/4" />
              </Stack>
            </Cluster>
          ))}
        </Stack>
      )}

      {error && (
        <Text tone="muted">Failed to load comments. Please try again.</Text>
      )}

      {data && displayComments.length === 0 && (
        <Text tone="muted">No comments yet. Be the first to comment!</Text>
      )}

      {displayComments.length > 0 && (
        <Stack gap={4}>
          {displayComments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              videoId={videoId}
              currentUserId={currentUserId}
              currentUser={currentUser}
              dispatchOptimistic={dispatchOptimistic}
              isDeleting={optimistic.deletingIds.has(comment.id)}
            />
          ))}

          {/* Load more button for comments */}
          {hasNextPage && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleLoadMore}
              disabled={isFetchingNextPage}
            >
              {isFetchingNextPage ? "Loading..." : "Load more comments"}
            </Button>
          )}
        </Stack>
      )}
    </Stack>
  );
}
