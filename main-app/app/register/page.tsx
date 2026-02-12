"use client";

import {
  Button,
  Input,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Center,
  Stack,
} from "@video/monochrome";

export default function RegisterPage() {
  return (
    <Center minHeight="screen" padding={6} background="subtle">
      <Card size="md">
        <CardHeader
          title="Create your account"
          subtitle="Start uploading and streaming in minutes."
        />
        <CardBody>
          <Stack gap={4}>
            <Input label="Full name" type="text" placeholder="Ada Lovelace" />
            <Input label="Email" type="email" placeholder="you@example.com" />
            <Input label="Password" type="password" placeholder="Create a password" />
            <Input label="Confirm password" type="password" placeholder="Repeat your password" />
            <div className="text-sm text-[var(--mono-600)]">
              Use your work email for faster approval.
            </div>
          </Stack>
        </CardBody>
        <CardFooter>
          <Stack gap={3}>
            <Button fullWidth>Create account</Button>
            <Button fullWidth variant="outline">
              I already have an account
            </Button>
          </Stack>
        </CardFooter>
      </Card>
    </Center>
  );
}
