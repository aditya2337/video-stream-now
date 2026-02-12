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
  Cluster,
} from "@video/monochrome";

export default function LoginPage() {
  return (
    <Center minHeight="screen" padding={6} background="subtle">
      <Card size="md">
        <CardHeader
          title="Welcome back"
          subtitle="Sign in to manage your uploads and streams."
        />
        <CardBody>
          <Stack gap={4}>
            <Input label="Email" type="email" placeholder="you@example.com" />
            <Input label="Password" type="password" placeholder="Enter your password" />
            <Cluster justify="between" className="text-sm text-[var(--mono-600)]">
              <span>Use your account email</span>
              <a className="font-semibold text-[var(--mono-800)]" href="/register">
                Create account
              </a>
            </Cluster>
          </Stack>
        </CardBody>
        <CardFooter>
          <Stack gap={3}>
            <Button fullWidth>Sign in</Button>
            <Button fullWidth variant="secondary">
              Continue with invite link
            </Button>
          </Stack>
        </CardFooter>
      </Card>
    </Center>
  );
}
