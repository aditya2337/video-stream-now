import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Container, Heading, Stack, Text } from "@video/monochrome";

export default async function HomePage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <Container paddingY={10}>
      <Stack gap={4}>
        <Heading level={2}>
          Welcome back, {session.user.name || session.user.email}
        </Heading>
        <Text tone="muted">
          Your dashboard is ready. Start uploading and streaming.
        </Text>
      </Stack>
    </Container>
  );
}
