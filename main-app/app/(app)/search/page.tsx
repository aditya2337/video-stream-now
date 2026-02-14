import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Container, Heading, Stack } from "@video/monochrome";
import { Suspense } from "react";
import SearchResults from "./SearchResults";

export default async function SearchPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <Container paddingY={10}>
      <Stack gap={6}>
        <Heading level={2}>Search</Heading>
        <Suspense fallback={null}>
          <SearchResults />
        </Suspense>
      </Stack>
    </Container>
  );
}
