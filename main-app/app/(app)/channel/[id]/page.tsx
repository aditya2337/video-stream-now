import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { users, subscriptions } from "@/lib/db/schema";
import { eq, and, sql } from "drizzle-orm";
import {
  Container,
  Stack,
  Cluster,
  Heading,
  Text,
  Avatar,
  Divider,
} from "@video/monochrome";
import SubscribeButton from "../../components/SubscribeButton";
import VideoGrid from "../../components/VideoGrid";

export default async function ChannelPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const { id: channelId } = await params;
  const currentUserId = session.user.id;

  // Fetch channel user
  const channelUser = await db
    .select({
      id: users.id,
      name: users.name,
      image: users.image,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.id, channelId))
    .then((rows) => rows[0]);

  if (!channelUser) {
    notFound();
  }

  // Fetch subscriber count and subscription status in parallel
  const [subscriberCountResult, subRow] = await Promise.all([
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(subscriptions)
      .where(eq(subscriptions.channelId, channelId)),
    db
      .select()
      .from(subscriptions)
      .where(
        and(
          eq(subscriptions.subscriberId, currentUserId),
          eq(subscriptions.channelId, channelId)
        )
      )
      .then((rows) => rows[0]),
  ]);

  const subscriberCount = subscriberCountResult[0]?.count ?? 0;
  const isSubscribed = !!subRow;
  const isOwner = currentUserId === channelId;

  const joinDate = channelUser.createdAt.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });

  return (
    <Container paddingY={6}>
      <Stack gap={6}>
        {/* Channel header */}
        <Cluster justify="between">
          <Cluster gap={4}>
            <Avatar
              name={channelUser.name || ""}
              src={channelUser.image || undefined}
              size="lg"
            />
            <Stack gap={1}>
              <Heading level={2}>
                {channelUser.name || "Unknown"}
              </Heading>
              <Cluster gap={3}>
                <Text size="sm" tone="muted">
                  {subscriberCount}{" "}
                  {subscriberCount === 1 ? "subscriber" : "subscribers"}
                </Text>
                <Text size="sm" tone="muted">
                  Joined {joinDate}
                </Text>
              </Cluster>
            </Stack>
          </Cluster>

          <SubscribeButton
            channelId={channelId}
            initialSubscribed={isSubscribed}
            isOwner={isOwner}
          />
        </Cluster>

        <Divider />

        {/* Channel videos */}
        <Stack gap={4}>
          <Heading level={4}>Videos</Heading>
          <VideoGrid
            endpoint={`/api/channel/${channelId}`}
            queryKey={`channel-${channelId}`}
            responseKey="videos"
            emptyTitle="This channel hasn't uploaded any videos yet."
          />
        </Stack>
      </Stack>
    </Container>
  );
}
