import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Container, Heading, Stack, Text, Cluster, Button } from "@video/monochrome";
import Link from "next/link";
import VideoGrid from "../components/VideoGrid";

export default async function MyVideosPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <Container paddingY={10}>
      <Stack gap={6}>
        <Cluster justify="between" align="center">
          <Stack gap={1}>
            <Heading level={2}>My Videos</Heading>
            <Text size="sm" tone="muted">
              Manage your uploaded videos.
            </Text>
          </Stack>
          <Link href="/upload">
            <Button size="sm">Upload</Button>
          </Link>
        </Cluster>
        <VideoGrid
          endpoint="/api/videos/mine"
          queryKey="my-videos"
          emptyTitle="You haven't uploaded any videos yet."
          emptyAction={{ label: "Upload a video", href: "/upload" }}
          showStatus
        />
      </Stack>
    </Container>
  );
}
