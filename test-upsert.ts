import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const doctor = await prisma.user.findFirst({ where: { role: "DOCTOR" } });
  const patient = await prisma.user.findFirst({ where: { role: "PATIENT" } });
  const doctorProfile = await prisma.doctorProfile.findFirst({ where: { userId: doctor?.id } });
  
  const slot = await prisma.appointmentSlot.findFirst({ where: { doctorId: doctorProfile?.id } });
  
  console.log("Slot ID:", slot?.id);
  console.log("Patient ID:", patient?.id);

  try {
    const newBooking = await prisma.$transaction(async (tx) => {
      const updatedSlot = await tx.appointmentSlot.update({
        where: { id: slot!.id },
        data: { status: "BOOKED" }
      });
      return await tx.booking.upsert({
        where: { slotId: updatedSlot.id },
        update: {
          patientId: patient!.id,
          status: "CONFIRMED",
          guestName: null,
          guestPhone: null,
          guestEmail: null,
        },
        create: {
          slotId: updatedSlot.id,
          patientId: patient!.id,
          status: "CONFIRMED",
        }
      });
    });
    console.log("First Upsert succeeded!", newBooking.id);

    // Now test updating the existing booking via upsert
    const updatedBooking = await prisma.$transaction(async (tx) => {
      return await tx.booking.upsert({
        where: { slotId: slot!.id },
        update: {
          patientId: patient!.id,
          status: "CONFIRMED",
          guestName: null,
          guestPhone: null,
          guestEmail: null,
        },
        create: {
          slotId: slot!.id,
          patientId: patient!.id,
          status: "CONFIRMED",
        }
      });
    });
    console.log("Second Upsert (update path) succeeded!", updatedBooking.id);
  } catch (error) {
    console.error("Upsert failed:", error);
  }
}

main().finally(() => prisma.$disconnect());
