import { auth, signOut } from "@/lib/auth";
import { redirect } from "next/navigation";
import {
  AppShell,
  Avatar,
  Button,
  Cluster,
  Container,
  Header,
  Text,
} from "@video/monochrome";
import { type ReactNode } from "react";
import SearchBar from "./components/SearchBar";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const user = session.user;

  return (
    <AppShell>
      <Header>
        <Container paddingY={3}>
          <Cluster justify="between" gap={4}>
            <Text size="lg" weight="semibold" as="a" href="/">
              VideoStream
            </Text>
            <SearchBar />
            <Cluster gap={3}>
              <a href="/videos">
                <Button variant="ghost" size="sm">
                  My Videos
                </Button>
              </a>
              <a href="/upload">
                <Button variant="outline" size="sm">
                  Upload
                </Button>
              </a>
              <a href="/profile">
                <Avatar
                  name={user.name || user.email || ""}
                  src={user.image || undefined}
                  size="sm"
                />
              </a>
              <form
                action={async () => {
                  "use server";
                  await signOut({ redirectTo: "/login" });
                }}
              >
                <Button variant="ghost" size="sm" type="submit">
                  Sign out
                </Button>
              </form>
            </Cluster>
          </Cluster>
        </Container>
      </Header>
      <main>{children}</main>
    </AppShell>
  );
}
