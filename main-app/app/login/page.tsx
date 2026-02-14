"use client";

import { Suspense, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Alert,
  Button,
  Input,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Center,
  Stack,
  Cluster,
  Text,
} from "@video/monochrome";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleCredentialSignIn(e: React.SubmitEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      setError("Invalid email or password");
      return;
    }

    router.push(callbackUrl);
    router.refresh();
  }

  async function handleGoogleSignIn() {
    await signIn("google", { callbackUrl });
  }

  return (
    <Card size="md">
      <CardHeader
        title="Welcome back"
        subtitle="Sign in to manage your uploads and streams."
      />
      <form onSubmit={handleCredentialSignIn}>
        <CardBody>
          <Stack gap={4}>
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              data-testid="login-email"
            />
            <Input
              label="Password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              data-testid="login-password"
            />
            {error && <Alert tone="danger">{error}</Alert>}
            <Cluster justify="between" align="center">
              <Text size="sm" tone="muted" as="span">
                Use your account email
              </Text>
              <Text size="sm" weight="semibold" as="a" href="/register">
                Create account
              </Text>
            </Cluster>
          </Stack>
        </CardBody>
        <CardFooter>
          <Stack gap={3}>
            <Button fullWidth type="submit" disabled={loading} data-testid="login-submit">
              {loading ? "Signing in..." : "Sign in"}
            </Button>
            <Button
              fullWidth
              variant="secondary"
              type="button"
              onClick={handleGoogleSignIn}
            >
              Continue with Google
            </Button>
          </Stack>
        </CardFooter>
      </form>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <Center minHeight="screen" padding={6} background="subtle">
      <Suspense>
        <LoginForm />
      </Suspense>
    </Center>
  );
}
