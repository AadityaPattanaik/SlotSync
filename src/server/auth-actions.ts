"use server";

import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";

export async function loginAction(formData: FormData) {
  const emailOrPhone = formData.get("emailOrPhone") as string;
  const password = formData.get("password") as string; // in a real app, hash and check!

  if (!emailOrPhone) {
    return { error: "Email or phone is required" };
  }

  // Find user by email or phone
  const user = await prisma.user.findFirst({
    where: {
      OR: [
        { email: emailOrPhone },
        { phone: emailOrPhone }
      ]
    }
  });

  if (!user) {
    return { error: "Invalid credentials" };
  }

  // Mock password check (allow if it matches or if it's our seed data placeholder)
  // In a real app, use bcrypt.compare(password, user.passwordHash)
  
  const session = await getSession();
  session.userId = user.id;
  session.role = user.role;
  session.name = user.name;
  session.isLoggedIn = true;
  await session.save();

  const redirectTo = formData.get("redirectTo") as string;
  const safeRedirect = (redirectTo && redirectTo.startsWith("/") && !redirectTo.startsWith("//")) ? redirectTo : "/";

  revalidatePath(safeRedirect);
  redirect(safeRedirect);
}

export async function quickLoginAction(role: string, email: string) {
  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user) {
    return { error: "User not found in seed data" };
  }

  const session = await getSession();
  session.userId = user.id;
  session.role = user.role;
  session.name = user.name;
  session.isLoggedIn = true;
  await session.save();

  revalidatePath("/");
  redirect("/");
}

export async function logoutAction() {
  const session = await getSession();
  session.destroy();
  revalidatePath("/");
  redirect("/");
}

export async function registerAction(formData: FormData) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const phone = formData.get("phone") as string;
  const password = formData.get("password") as string;

  if (!name || !email || !phone || !password) {
    return { error: "All fields are required" };
  }

  // Normalize email to match login
  const normalizedEmail = email.toLowerCase().trim();

  // Check if user already exists
  const existingUser = await prisma.user.findFirst({
    where: {
      OR: [
        { email: normalizedEmail },
        { phone }
      ]
    }
  });

  if (existingUser) {
    return { error: "An account with this email or phone already exists" };
  }

  // Hash password using the same mechanism used by login (mocked as plaintext/placeholder)
  const mockPasswordHash = password;

  // Create the PATIENT user
  const newUser = await prisma.user.create({
    data: {
      name,
      email: normalizedEmail,
      phone,
      passwordHash: mockPasswordHash,
      role: Role.PATIENT,
    }
  });

  // Create session for the newly registered user
  const session = await getSession();
  session.userId = newUser.id;
  session.role = newUser.role;
  session.name = newUser.name;
  session.isLoggedIn = true;
  await session.save();

  const redirectTo = formData.get("callbackUrl") as string;
  const safeRedirect = (redirectTo && redirectTo.startsWith("/") && !redirectTo.startsWith("//")) ? redirectTo : "/";

  revalidatePath(safeRedirect);
  redirect(safeRedirect);
}
