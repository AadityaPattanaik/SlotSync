const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const patientB = await prisma.user.create({
    data: {
      name: "Patient B",
      email: "patientB@gmail.com",
      phone: "+91-9876543210",
      passwordHash: "any",
      role: "PATIENT",
    }
  });

  const slot = await prisma.appointmentSlot.findFirst({
    where: { booking: { isNot: null } }
  });

  if (slot) {
    await prisma.waitlistEntry.create({
      data: {
        patientId: patientB.id,
        doctorId: slot.doctorId,
        preferredDate: slot.startTime,
        status: "WAITING",
      }
    });
    console.log("Created Patient B and matching waitlist entry.");
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
