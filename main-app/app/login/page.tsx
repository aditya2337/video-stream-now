"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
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
    <Center minHeight="screen" padding={6} background="subtle">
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
              />
              <Input
                label="Password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              {error && <p className="text-sm text-red-600">{error}</p>}
              <Cluster
                justify="between"
                className="text-sm text-[var(--mono-600)]"
              >
                <span>Use your account email</span>
                <a
                  className="font-semibold text-[var(--mono-800)]"
                  href="/register"
                >
                  Create account
                </a>
              </Cluster>
            </Stack>
          </CardBody>
          <CardFooter>
            <Stack gap={3}>
              <Button fullWidth type="submit" disabled={loading}>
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
    </Center>
  );
}
