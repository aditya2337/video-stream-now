"use client";

import { Button, Input, Card, CardBody, CardFooter, CardHeader } from "@video/monochrome";

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--mono-50)] px-6 py-16">
      <Card className="w-full max-w-md">
        <CardHeader
          title="Create your account"
          subtitle="Start uploading and streaming in minutes."
        />
        <CardBody className="flex flex-col gap-4">
          <Input label="Full name" type="text" placeholder="Ada Lovelace" />
          <Input label="Email" type="email" placeholder="you@example.com" />
          <Input label="Password" type="password" placeholder="Create a password" />
          <Input label="Confirm password" type="password" placeholder="Repeat your password" />
          <div className="text-sm text-[var(--mono-600)]">
            Use your work email for faster approval.
          </div>
        </CardBody>
        <CardFooter className="flex flex-col gap-3">
          <Button className="w-full">Create account</Button>
          <Button className="w-full" variant="outline">
            I already have an account
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}
