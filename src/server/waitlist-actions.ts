"use server";

import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function joinWaitlistAction(doctorId: string, dateString: string) {
  const session = await getSession();

  if (!session.isLoggedIn || session.role !== "PATIENT") {
    return { error: "You must be signed in as a patient to join the waitlist." };
  }

  const preferredDate = new Date(dateString);
  preferredDate.setHours(0, 0, 0, 0);

  const nextDay = new Date(preferredDate);
  nextDay.setDate(nextDay.getDate() + 1);

  try {
    // Check if entry already exists
    const existing = await prisma.waitlistEntry.findFirst({
      where: {
        patientId: session.userId,
        doctorId: doctorId,
        preferredDate: {
          gte: preferredDate,
          lt: nextDay
        },
        status: { in: ["WAITING", "NOTIFIED"] }
      }
    });

    if (existing) {
      return { error: "You are already on the waitlist for this date." };
    }

    await prisma.waitlistEntry.create({
      data: {
        patientId: session.userId,
        doctorId: doctorId,
        preferredDate: preferredDate,
        status: "WAITING"
      }
    });

    return { success: true };
  } catch (error: any) {
    console.error("Waitlist error:", error);
    return { error: "Failed to join waitlist. Please try again." };
  }
}

export async function claimWaitlistSlotAction(slotId: string) {
  const session = await getSession();

  if (!session.isLoggedIn || session.role !== "PATIENT") {
    return { error: "You must be signed in as a patient to claim a slot." };
  }

  try {
    const booking = await prisma.$transaction(async (tx) => {
      // 1. Verify Slot
      const slot = await tx.appointmentSlot.findUnique({
        where: { id: slotId },
      });

      if (!slot) throw new Error("Slot not found.");
      if (slot.status !== "AVAILABLE") throw new Error("This slot is no longer available.");

      const slotDate = new Date(slot.startTime);
      slotDate.setHours(0, 0, 0, 0);
      const nextDay = new Date(slotDate);
      nextDay.setDate(nextDay.getDate() + 1);

      // 2. Verify Waitlist Entry
      const waitlistEntry = await tx.waitlistEntry.findFirst({
        where: {
          patientId: session.userId,
          doctorId: slot.doctorId,
          preferredDate: {
            gte: slotDate,
            lt: nextDay
          },
          status: { in: ["WAITING", "NOTIFIED"] }
        }
      });

      if (!waitlistEntry) {
        throw new Error("You do not have an active waitlist entry for this doctor on this date.");
      }

      // 3. Update Slot Status
      const updatedSlot = await tx.appointmentSlot.update({
        where: { id: slot.id },
        data: { status: "BOOKED" }
      });

      // 4. Create or Update Booking
      const newBooking = await tx.booking.upsert({
        where: { slotId: updatedSlot.id },
        update: {
          patientId: session.userId,
          status: "CONFIRMED",
          guestName: null,
          guestPhone: null,
          guestEmail: null,
        },
        create: {
          slotId: updatedSlot.id,
          patientId: session.userId,
          status: "CONFIRMED",
        }
      });

      // 5. Update Waitlist Entry
      await tx.waitlistEntry.update({
        where: { id: waitlistEntry.id },
        data: { status: "FULFILLED" }
      });

      return newBooking;
    });

    return { success: true, bookingId: booking.id };
  } catch (error: any) {
    console.error("Claim waitlist slot error:", error);
    if (error.code === "P2002") {
      return { error: "This slot is no longer available. Please choose another slot." };
    }
    return { error: error.message || "An error occurred while claiming the slot. Please try again." };
  }
}
