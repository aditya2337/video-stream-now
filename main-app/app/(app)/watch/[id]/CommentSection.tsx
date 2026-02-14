"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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

type CommentsResponse = {
  comments: Comment[];
  total: number;
  hasMore: boolean;
};

type CommentSectionProps = {
  videoId: string;
  currentUserId: string;
};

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
}: {
  videoId: string;
  parentId?: string | null;
  onSuccess?: () => void;
  onCancel?: () => void;
  placeholder?: string;
  autoFocus?: boolean;
}) {
  const [content, setContent] = useState("");
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: () => createComment({ videoId, content, parentId }),
    onSuccess: () => {
      setContent("");
      queryClient.invalidateQueries({ queryKey: ["comments", videoId] });
      onSuccess?.();
    },
  });

  const handleSubmit = (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!content.trim() || mutation.isPending) return;
    mutation.mutate();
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
            disabled={!content.trim() || mutation.isPending}
          >
            {mutation.isPending ? "Posting..." : parentId ? "Reply" : "Comment"}
          </Button>
        </Cluster>
        {mutation.isError && (
          <Text size="xs" tone="danger">
            Failed to post comment. Please try again.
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
  depth = 0,
}: {
  comment: Comment;
  videoId: string;
  currentUserId: string;
  depth?: number;
}) {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: () => deleteComment(comment.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", videoId] });
    },
  });

  const isOwner = comment.user.id === currentUserId;
  // Cap nesting depth for readability (replies beyond depth 2 are flat)
  const maxDepth = 2;
  const indentStyle =
    depth > 0
      ? { marginLeft: `${Math.min(depth, maxDepth) * 24}px` }
      : undefined;

  return (
    <div style={indentStyle}>
      <Stack gap={2}>
        <Cluster gap={2}>
          <a href={`/channel/${comment.user.id}`}>
            <Avatar
              name={comment.user.name || ""}
              src={comment.user.image || undefined}
              size="sm"
            />
          </a>
          <Stack gap={1} style={{ flex: 1 }}>
            <Cluster gap={2}>
              <a href={`/channel/${comment.user.id}`}>
                <Text size="sm" weight="semibold">
                  {comment.user.name || "Unknown"}
                </Text>
              </a>
              <Text size="xs" tone="muted">
                {formatRelativeDate(comment.createdAt)}
              </Text>
            </Cluster>
            <Text size="sm">{comment.content}</Text>
            <Cluster gap={2}>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowReplyForm(!showReplyForm)}
              >
                Reply
              </Button>
              {isOwner && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => deleteMutation.mutate()}
                  disabled={deleteMutation.isPending}
                >
                  {deleteMutation.isPending ? "Deleting..." : "Delete"}
                </Button>
              )}
            </Cluster>
          </Stack>
        </Cluster>

        {showReplyForm && (
          <div style={{ marginLeft: "40px" }}>
            <CommentForm
              videoId={videoId}
              parentId={comment.id}
              placeholder="Write a reply..."
              autoFocus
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
}: CommentSectionProps) {
  const {
    data,
    isLoading,
    error,
  } = useQuery<CommentsResponse>({
    queryKey: ["comments", videoId],
    queryFn: async () => {
      const res = await fetch(`/api/videos/${videoId}/comments`);
      if (!res.ok) throw new Error("Failed to fetch comments");
      return res.json();
    },
  });

  return (
    <Stack gap={4}>
      <Text size="lg" weight="semibold">
        Comments {data ? `(${data.total})` : ""}
      </Text>

      {/* New comment form */}
      <CommentForm videoId={videoId} />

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

      {data && data.comments.length === 0 && (
        <Text tone="muted">No comments yet. Be the first to comment!</Text>
      )}

      {data && data.comments.length > 0 && (
        <Stack gap={4}>
          {data.comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              videoId={videoId}
              currentUserId={currentUserId}
            />
          ))}
        </Stack>
      )}
    </Stack>
  );
}
