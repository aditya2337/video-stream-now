"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: React.SubmitEvent) {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    setLoading(true);

    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Something went wrong");
      return;
    }

    router.push("/login");
  }

  return (
    <Center minHeight="screen" padding={6} background="subtle">
      <Card size="md">
        <CardHeader
          title="Create your account"
          subtitle="Start uploading and streaming in minutes."
        />
        <form onSubmit={handleRegister}>
          <CardBody>
            <Stack gap={4}>
              <Input
                label="Full name"
                type="text"
                placeholder="Ada Lovelace"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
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
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <Input
                label="Confirm password"
                type="password"
                placeholder="Repeat your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              {error && (
                <p className="text-sm text-red-600">{error}</p>
              )}
              <div className="text-sm text-[var(--mono-600)]">
                Use your work email for faster approval.
              </div>
            </Stack>
          </CardBody>
          <CardFooter>
            <Stack gap={3}>
              <Button fullWidth type="submit" disabled={loading}>
                {loading ? "Creating account..." : "Create account"}
              </Button>
              <Button
                fullWidth
                variant="outline"
                type="button"
                onClick={() => router.push("/login")}
              >
                I already have an account
              </Button>
            </Stack>
          </CardFooter>
        </form>
      </Card>
    </Center>
  );
}
