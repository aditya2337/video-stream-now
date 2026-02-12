"use client";

import { Button, Input, Card, CardBody, CardFooter, CardHeader } from "@video/monochrome";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--mono-50)] px-6 py-16">
      <Card className="w-full max-w-md">
        <CardHeader
          title="Welcome back"
          subtitle="Sign in to manage your uploads and streams."
        />
        <CardBody className="flex flex-col gap-4">
          <Input label="Email" type="email" placeholder="you@example.com" />
          <Input label="Password" type="password" placeholder="Enter your password" />
          <div className="flex items-center justify-between text-sm text-[var(--mono-600)]">
            <span>Use your account email</span>
            <a className="font-semibold text-[var(--mono-800)]" href="/register">
              Create account
            </a>
          </div>
        </CardBody>
        <CardFooter className="flex flex-col gap-3">
          <Button className="w-full">Sign in</Button>
          <Button className="w-full" variant="secondary">
            Continue with invite link
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}
