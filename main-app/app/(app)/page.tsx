import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Stack } from "@video/monochrome";

export default async function HomePage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <Stack gap={4}>
        <h1 className="text-2xl font-bold text-[var(--mono-900)]">
          Welcome back, {session.user.name || session.user.email}
        </h1>
        <p className="text-[var(--mono-600)]">
          Your dashboard is ready. Start uploading and streaming.
        </p>
      </Stack>
    </div>
  );
}
