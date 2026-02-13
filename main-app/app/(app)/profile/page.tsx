"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { updateProfile, updatePassword } from "@/lib/actions/profile";
import {
  Alert,
  Avatar,
  Button,
  Card,
  CardBody,
  CardHeader,
  Container,
  Cluster,
  Divider,
  Heading,
  Input,
  Skeleton,
  Stack,
  Text,
} from "@video/monochrome";

type ProfileData = {
  user: {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
    hasPassword: boolean;
    createdAt: string;
  };
  linkedAccounts: { provider: string; providerAccountId: string }[];
};

async function fetchProfile(): Promise<ProfileData> {
  const res = await fetch("/api/profile");
  if (!res.ok) {
    throw new Error("Failed to load profile");
  }
  return res.json();
}

function ProfileInfoSection({ profile }: { profile: ProfileData }) {
  const [name, setName] = useState(profile.user.name || "");
  const [email, setEmail] = useState(profile.user.email);
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });

  function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault();
    mutation.mutate({ name, email });
  }

  return (
    <Card>
      <CardHeader
        title="Profile Information"
        subtitle="Update your name and email address."
      />
      <form onSubmit={handleSubmit}>
        <CardBody>
          <Stack gap={4}>
            <Cluster gap={4} align="center">
              <Avatar
                name={profile.user.name || profile.user.email}
                src={profile.user.image || undefined}
                size="lg"
              />
              <Stack gap={1}>
                <Text weight="semibold">
                  {profile.user.name || "No name set"}
                </Text>
                <Text size="sm" tone="muted">
                  {profile.user.email}
                </Text>
              </Stack>
            </Cluster>
            <Divider />
            <Input
              label="Name"
              type="text"
              placeholder="Your name"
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
            {mutation.isError && (
              <Alert tone="danger">
                {mutation.error instanceof Error
                  ? mutation.error.message
                  : "Failed to update profile"}
              </Alert>
            )}
            {mutation.isSuccess && (
              <Alert tone="success">Profile updated successfully</Alert>
            )}
            <Cluster justify="end">
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? "Saving..." : "Save changes"}
              </Button>
            </Cluster>
          </Stack>
        </CardBody>
      </form>
    </Card>
  );
}

function PasswordSection({ hasPassword }: { hasPassword: boolean }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [validationError, setValidationError] = useState("");
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: updatePassword,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    },
  });

  function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault();
    setValidationError("");

    if (newPassword !== confirmPassword) {
      setValidationError("Passwords do not match");
      return;
    }

    if (newPassword.length < 8) {
      setValidationError("Password must be at least 8 characters");
      return;
    }

    const body: { currentPassword?: string; newPassword: string } = {
      newPassword,
    };
    if (hasPassword) {
      body.currentPassword = currentPassword;
    }

    mutation.mutate(body);
  }

  const errorMessage =
    validationError ||
    (mutation.isError
      ? mutation.error instanceof Error
        ? mutation.error.message
        : "Failed to update password"
      : "");

  return (
    <Card>
      <CardHeader
        title={hasPassword ? "Change Password" : "Set Password"}
        subtitle={
          hasPassword
            ? "Update your account password."
            : "Add a password to sign in with email and password."
        }
      />
      <form onSubmit={handleSubmit}>
        <CardBody>
          <Stack gap={4}>
            {hasPassword && (
              <Input
                label="Current Password"
                type="password"
                placeholder="Enter current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            )}
            <Input
              label="New Password"
              type="password"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <Input
              label="Confirm New Password"
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            {errorMessage && <Alert tone="danger">{errorMessage}</Alert>}
            {mutation.isSuccess && (
              <Alert tone="success">
                {hasPassword
                  ? "Password updated successfully"
                  : "Password set successfully. You can now sign in with email and password."}
              </Alert>
            )}
            <Cluster justify="end">
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending
                  ? "Saving..."
                  : hasPassword
                    ? "Update password"
                    : "Set password"}
              </Button>
            </Cluster>
          </Stack>
        </CardBody>
      </form>
    </Card>
  );
}

function LinkedAccountsSection({
  linkedAccounts,
}: {
  linkedAccounts: ProfileData["linkedAccounts"];
}) {
  const [loading, setLoading] = useState(false);

  const hasGoogle = linkedAccounts.some((a) => a.provider === "google");

  async function handleLinkGoogle() {
    setLoading(true);
    await signIn("google", { callbackUrl: "/profile" });
  }

  return (
    <Card>
      <CardHeader
        title="Linked Accounts"
        subtitle="Manage your connected sign-in methods."
      />
      <CardBody>
        <Stack gap={4}>
          <Cluster justify="between" align="center">
            <Stack gap={1}>
              <Text weight="semibold">Google</Text>
              <Text size="sm" tone="muted">
                {hasGoogle
                  ? "Your Google account is linked"
                  : "Link your Google account for quick sign-in"}
              </Text>
            </Stack>
            {hasGoogle ? (
              <Button variant="outline" size="sm" disabled>
                Linked
              </Button>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                onClick={handleLinkGoogle}
                disabled={loading}
              >
                {loading ? "Linking..." : "Link Google"}
              </Button>
            )}
          </Cluster>
        </Stack>
      </CardBody>
    </Card>
  );
}

function ProfileSkeleton() {
  return (
    <Container maxWidth="md" paddingY={10}>
      <Stack gap={6}>
        <Heading level={2}>Profile</Heading>
        <Card>
          <CardBody>
            <Stack gap={4}>
              <Skeleton className="h-12 w-12 rounded-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </Stack>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <Stack gap={4}>
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </Stack>
          </CardBody>
        </Card>
      </Stack>
    </Container>
  );
}

export default function ProfilePage() {
  const { data: profile, isLoading, error } = useQuery({
    queryKey: ["profile"],
    queryFn: fetchProfile,
  });

  if (isLoading) {
    return <ProfileSkeleton />;
  }

  if (error || !profile) {
    return (
      <Container maxWidth="md" paddingY={10}>
        <Stack gap={6}>
          <Heading level={2}>Profile</Heading>
          <Alert tone="danger">
            {error instanceof Error
              ? error.message
              : "Failed to load profile"}
          </Alert>
        </Stack>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" paddingY={10}>
      <Stack gap={6}>
        <Stack gap={1}>
          <Heading level={2}>Profile</Heading>
          <Text tone="muted">
            Manage your account settings and linked sign-in methods.
          </Text>
        </Stack>
        <ProfileInfoSection profile={profile} />
        <PasswordSection hasPassword={profile.user.hasPassword} />
        <LinkedAccountsSection linkedAccounts={profile.linkedAccounts} />
      </Stack>
    </Container>
  );
}
