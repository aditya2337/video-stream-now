import { auth, signOut } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Avatar, Cluster, Button } from "@video/monochrome";
import { type ReactNode } from "react";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const user = session.user;

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-[var(--mono-200)] bg-[var(--mono-50)]">
        <Cluster justify="between" className="mx-auto max-w-7xl px-6 py-3">
          <a href="/" className="text-lg font-semibold text-[var(--mono-900)]">
            VideoStream
          </a>
          <Cluster gap={3}>
            <Avatar name={user.name || user.email || ""} src={user.image || undefined} size="sm" />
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
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
