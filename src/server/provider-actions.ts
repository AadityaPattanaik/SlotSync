"use server";

import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function toggleProviderAvailability(isAvailable: boolean) {
  const session = await getSession();
  
  if (!session || session.role !== "DOCTOR") {
    throw new Error("Unauthorized");
  }

  const doctorProfile = await prisma.doctorProfile.findUnique({
    where: { userId: session.userId! }
  });

  if (!doctorProfile) {
    throw new Error("Provider profile not found");
  }

  await prisma.doctorProfile.update({
    where: { id: doctorProfile.id },
    data: { isAvailable }
  });

  revalidatePath("/provider/dashboard");
  revalidatePath("/doctors");
  revalidatePath(`/doctors/${doctorProfile.id}`);
  revalidatePath(`/doctors/${doctorProfile.id}/book`);
  
  return { success: true };
}
