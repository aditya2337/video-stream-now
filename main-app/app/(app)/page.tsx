import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Container, Heading, Stack } from "@video/monochrome";
import HomeFeed from "./components/HomeFeed";

export default async function HomePage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <Container paddingY={10}>
      <Stack gap={6}>
        <Heading level={2}>Feed</Heading>
        <HomeFeed />
      </Stack>
    </Container>
  );
}
