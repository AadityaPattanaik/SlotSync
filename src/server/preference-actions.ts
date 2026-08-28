"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";

export async function addPreference(
  type: "PRIMARY" | "SECONDARY",
  entityType: "DOCTOR" | "CLINIC" | "SPECIALTY",
  entityValue: string,
  timePreference?: string
) {
  const session = await getSession();
  if (!session.isLoggedIn || session.role !== "PATIENT") {
    throw new Error("Unauthorized");
  }

  if (!entityValue || entityValue.trim() === "") {
    throw new Error("Value cannot be empty");
  }

  // If primary, ensure there's only one primary preference by deleting any existing one
  if (type === "PRIMARY") {
    await prisma.patientPreference.deleteMany({
      where: {
        patientId: session.userId,
        type: "PRIMARY",
      },
    });
  }

  // Check if it already exists to avoid duplicates
  const existing = await prisma.patientPreference.findFirst({
    where: {
      patientId: session.userId,
      entityType,
      entityValue,
    },
  });

  if (existing) {
    if (existing.type !== type || existing.timePreference !== timePreference) {
      await prisma.patientPreference.update({
        where: { id: existing.id },
        data: { type, timePreference: timePreference || null },
      });
    }
  } else {
    await prisma.patientPreference.create({
      data: {
        patientId: session.userId,
        type,
        entityType,
        entityValue,
        timePreference: timePreference || null,
      },
    });
  }

  revalidatePath("/profile");
  revalidatePath("/dashboard");
}

export async function removePreference(id: string) {
  const session = await getSession();
  if (!session.isLoggedIn || session.role !== "PATIENT") {
    throw new Error("Unauthorized");
  }

  const preference = await prisma.patientPreference.findUnique({
    where: { id },
  });

  if (!preference) {
    throw new Error("Preference not found");
  }

  if (preference.patientId !== session.userId) {
    throw new Error("Forbidden");
  }

  await prisma.patientPreference.delete({
    where: { id },
  });

  revalidatePath("/profile");
  revalidatePath("/dashboard");
}
