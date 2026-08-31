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

  const now = new Date();

  if (!isAvailable) {
    // Flag upcoming appointments for emergency reallocation
    const upcomingSlots = await prisma.appointmentSlot.findMany({
      where: {
        doctorId: doctorProfile.id,
        startTime: { gt: now },
        status: "BOOKED"
      },
      include: { booking: true }
    });

    if (upcomingSlots.length > 0) {
      await prisma.appointmentSlot.updateMany({
        where: {
          id: { in: upcomingSlots.map(s => s.id) }
        },
        data: { status: "PENDING_TRANSFER" }
      });

      const notificationsToCreate = upcomingSlots
        .filter(slot => slot.booking?.patientId)
        .map(slot => ({
          userId: slot.booking!.patientId!,
          title: "Emergency: Appointment Requires Action",
          message: `Your doctor has marked themselves as unavailable due to an emergency. Your appointment on ${slot.startTime.toLocaleDateString()} requires reallocation.`,
          type: "REALLOCATION",
          slotId: slot.id,
          actionUrl: `/appointments/${slot.booking!.id}`
        }));

      if (notificationsToCreate.length > 0) {
        await prisma.notification.createMany({
          data: notificationsToCreate
        });
      }
    }
  } else {
    // Revert flagged appointments back to BOOKED
    const pendingSlots = await prisma.appointmentSlot.findMany({
      where: {
        doctorId: doctorProfile.id,
        startTime: { gt: now },
        status: "PENDING_TRANSFER"
      },
      include: { booking: true }
    });

    if (pendingSlots.length > 0) {
      await prisma.appointmentSlot.updateMany({
        where: {
          id: { in: pendingSlots.map(s => s.id) }
        },
        data: { status: "BOOKED" }
      });

      const notificationsToCreate = pendingSlots
        .filter(slot => slot.booking?.patientId)
        .map(slot => ({
          userId: slot.booking!.patientId!,
          title: "Appointment Reconfirmed",
          message: `Your doctor is available again. Your appointment on ${slot.startTime.toLocaleDateString()} is confirmed.`,
          type: "GENERAL",
          slotId: slot.id,
          actionUrl: `/appointments/${slot.booking!.id}`
        }));

      if (notificationsToCreate.length > 0) {
        await prisma.notification.createMany({
          data: notificationsToCreate
        });
      }
    }
  }

  revalidatePath("/provider/dashboard");
  revalidatePath("/doctors");
  revalidatePath(`/doctors/${doctorProfile.id}`);
  revalidatePath(`/doctors/${doctorProfile.id}/book`);
  
  return { success: true };
}

export async function generateSlotsAction(dateStr: string) {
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

  const targetDate = new Date(dateStr);
  if (isNaN(targetDate.getTime())) {
    throw new Error("Invalid date");
  }
  
  // Set targetDate to start of day
  targetDate.setHours(0, 0, 0, 0);

  const now = new Date();
  now.setHours(0, 0, 0, 0);
  if (targetDate < now) {
    throw new Error("Cannot generate slots in the past");
  }

  // Parse availableDays (e.g. "Mon,Tue,Wed,Thu,Fri")
  const daysMap: Record<string, number> = { "Sun": 0, "Mon": 1, "Tue": 2, "Wed": 3, "Thu": 4, "Fri": 5, "Sat": 6 };
  const availableDaysNum = doctorProfile.availableDays.split(',').map(d => daysMap[d.trim()]);
  
  if (!availableDaysNum.includes(targetDate.getDay())) {
    throw new Error("Selected date is not one of your configured available days");
  }

  const slotDuration = doctorProfile.slotDurationMinutes;
  if (slotDuration <= 0) {
    throw new Error("Invalid slot duration configured in profile");
  }

  // Define sensible working hours: 9:00 AM - 1:00 PM and 2:00 PM - 5:00 PM
  const times = [];
  
  const currentTime = new Date(targetDate);
  currentTime.setHours(9, 0, 0, 0);
  const endMorning = new Date(targetDate);
  endMorning.setHours(13, 0, 0, 0);
  
  while (currentTime.getTime() + slotDuration * 60000 <= endMorning.getTime()) {
    times.push(new Date(currentTime));
    currentTime.setTime(currentTime.getTime() + slotDuration * 60000);
  }

  currentTime.setHours(14, 0, 0, 0);
  const endAfternoon = new Date(targetDate);
  endAfternoon.setHours(17, 0, 0, 0);
  
  while (currentTime.getTime() + slotDuration * 60000 <= endAfternoon.getTime()) {
    times.push(new Date(currentTime));
    currentTime.setTime(currentTime.getTime() + slotDuration * 60000);
  }

  let createdCount = 0;
  for (const start of times) {
    const end = new Date(start.getTime() + slotDuration * 60000);
    
    // Check if a slot already exists for this exact time
    const existingSlot = await prisma.appointmentSlot.findFirst({
      where: {
        doctorId: doctorProfile.id,
        startTime: start
      }
    });

    if (!existingSlot) {
      await prisma.appointmentSlot.create({
        data: {
          doctorId: doctorProfile.id,
          startTime: start,
          endTime: end,
          slotType: "STANDARD",
          status: "AVAILABLE",
        }
      });
      createdCount++;
    }
  }

  revalidatePath("/provider/dashboard");
  revalidatePath("/provider/dashboard/schedule");
  return { success: true, message: `Created ${createdCount} slots.` };
}

export async function deleteSlotAction(slotId: string) {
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

  // Use a transaction to safely verify the slot status hasn't changed right before deletion
  const result = await prisma.$transaction(async (tx) => {
    const slot = await tx.appointmentSlot.findUnique({
      where: { id: slotId },
      include: { booking: true }
    });

    if (!slot) {
      throw new Error("Slot not found");
    }

    if (slot.doctorId !== doctorProfile.id) {
      throw new Error("Unauthorized: This slot belongs to another doctor");
    }

    if (slot.status !== "AVAILABLE" || slot.booking) {
      throw new Error("Cannot delete a slot that is already booked or otherwise unavailable");
    }

    await tx.appointmentSlot.delete({
      where: { id: slotId }
    });

    return true;
  });

  revalidatePath("/provider/dashboard");
  revalidatePath("/provider/dashboard/schedule");
  return { success: result };
}
