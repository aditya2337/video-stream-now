"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

export async function updateProfile(data: { name: string; email: string }) {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  if (!data.email) {
    throw new Error("Email is required");
  }

  const existingUser = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, data.email))
    .then((rows) => rows[0]);

  if (existingUser && existingUser.id !== session.user.id) {
    throw new Error("This email is already in use by another account");
  }

  const [updatedUser] = await db
    .update(users)
    .set({
      name: data.name || null,
      email: data.email,
      updatedAt: new Date(),
    })
    .where(eq(users.id, session.user.id))
    .returning({
      id: users.id,
      name: users.name,
      email: users.email,
    });

  return updatedUser;
}

export async function updatePassword(data: {
  currentPassword?: string;
  newPassword: string;
}) {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  if (!data.newPassword || data.newPassword.length < 8) {
    throw new Error("New password must be at least 8 characters");
  }

  const user = await db
    .select({ password: users.password })
    .from(users)
    .where(eq(users.id, session.user.id))
    .then((rows) => rows[0]);

  if (!user) {
    throw new Error("User not found");
  }

  if (user.password) {
    if (!data.currentPassword) {
      throw new Error("Current password is required");
    }

    const isValid = await bcrypt.compare(data.currentPassword, user.password);
    if (!isValid) {
      throw new Error("Current password is incorrect");
    }
  }

  const hashedPassword = await bcrypt.hash(data.newPassword, 12);

  await db
    .update(users)
    .set({
      password: hashedPassword,
      updatedAt: new Date(),
    })
    .where(eq(users.id, session.user.id));

  return { message: "Password updated successfully" };
}
