import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Container, Heading, Stack } from "@video/monochrome";
import VideoGrid from "./components/VideoGrid";

export default async function HomePage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <Container paddingY={10}>
      <Stack gap={6}>
        <Heading level={2}>Feed</Heading>
        <VideoGrid
          endpoint="/api/videos"
          queryKey="feed"
          emptyTitle="Nothing here yet. Be the first to upload a video!"
          emptyAction={{ label: "Upload a video", href: "/upload" }}
        />
      </Stack>
    </Container>
  );
}
