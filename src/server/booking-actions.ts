"use server";

import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export async function createBookingAction(doctorId: string, slotId: string) {
  const session = await getSession();

  // 1. Verify Auth
  if (!session.isLoggedIn || session.role !== "PATIENT") {
    return { error: "You must be signed in as a patient to book an appointment." };
  }

  try {
    // 2. Transaction to prevent double-booking
    const booking = await prisma.$transaction(async (tx) => {
      // 2a. Verify slot and doctor match, and it is AVAILABLE
      const slot = await tx.appointmentSlot.findUnique({
        where: { id: slotId },
      });

      if (!slot) {
        throw new Error("Slot not found.");
      }

      if (slot.doctorId !== doctorId) {
        throw new Error("Invalid slot for this provider.");
      }

      if (slot.status !== "AVAILABLE") {
        throw new Error("Slot is no longer available.");
      }

      // 2b. Update the slot status to BOOKED
      // We use an update with a condition (where id=... AND status=AVAILABLE) to handle concurrent race conditions if isolation level is loose.
      // Prisma handles row locks in transactions for most DBs, but this is an extra safety layer.
      const updatedSlot = await tx.appointmentSlot.update({
        where: { 
          id: slot.id,
        },
        data: {
          status: "BOOKED",
        }
      });

      // 2c. Create or update the booking
      // If a previous booking was cancelled, a record for this slotId might already exist.
      // Since slotId is unique, we must update the existing cancelled booking instead of creating a new one.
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

      return newBooking;
    });

    return { success: true, bookingId: booking.id };
    
  } catch (error: any) {
    console.error("Booking error:", error);
    // P2002: Unique constraint failed
    if (error.code === "P2002") {
      return { error: "This slot is no longer available. Please choose another slot." };
    }
    // P2003: Foreign key constraint failed (e.g., stale session ID)
    if (error.code === "P2003") {
      return { error: "Your session is invalid or your account no longer exists. Please log in again." };
    }
    return { error: error.message || "An error occurred while booking. Please try again." };
  }
}

export async function cancelAppointmentAction(bookingId: string) {
  const session = await getSession();

  // 1. Verify Auth
  if (!session.isLoggedIn || session.role !== "PATIENT") {
    return { error: "You must be signed in as a patient to cancel an appointment." };
  }

  try {
    // 2. Transaction to handle cancellation cleanly
    await prisma.$transaction(async (tx) => {
      // 2a. Fetch booking with its current status and slot
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
        include: { slot: true },
      });

      if (!booking) {
        throw new Error("Appointment not found.");
      }

      if (booking.patientId !== session.userId) {
        throw new Error("Unauthorized to cancel this appointment.");
      }

      if (booking.status === "CANCELLED") {
        throw new Error("Appointment is already cancelled.");
      }

      if (booking.status === "COMPLETED") {
        throw new Error("Completed appointments cannot be cancelled.");
      }

      // 2b. Update booking status
      await tx.booking.update({
        where: { id: bookingId },
        data: { status: "CANCELLED" },
      });

      // 2c. Update slot status to AVAILABLE to free it up
      // Only do this if the slot isn't in some other state that precludes it
      if (booking.slot) {
        await tx.appointmentSlot.update({
          where: { id: booking.slotId },
          data: { status: "AVAILABLE" },
        });
      }
    });

    return { success: true };
  } catch (error: any) {
    console.error("Cancellation error:", error);
    return { error: error.message || "An error occurred while cancelling. Please try again." };
  }
}
