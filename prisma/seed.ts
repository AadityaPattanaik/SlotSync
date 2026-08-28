import { PrismaClient, Role, ClinicType, SlotType, SlotStatus } from "@prisma/client";

const prisma = new PrismaClient();

// ─── Helpers ────────────────────────────────────────────────
function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function setHour(date: Date, hour: number, minute = 0): Date {
  const d = new Date(date);
  d.setHours(hour, minute, 0, 0);
  return d;
}

// ─── Main Seed ──────────────────────────────────────────────
async function main() {
  console.log("🌱 Starting seed...");

  // Clean existing data
  await prisma.waitlistEntry.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.appointmentSlot.deleteMany();
  await prisma.doctorProfile.deleteMany();
  await prisma.clinic.deleteMany();
  await prisma.user.deleteMany();

  // ── 1. Clinics ───────────────────────────────────────────
  const hospital = await prisma.clinic.create({
    data: {
      name: "City General Hospital",
      type: ClinicType.HOSPITAL,
      address: "12, MG Road, Connaught Place",
      city: "New Delhi",
      latitude: 28.6315,
      longitude: 77.2167,
      phone: "+91-11-23456789",
    },
  });

  const localClinic = await prisma.clinic.create({
    data: {
      name: "Sunrise Health Clinic",
      type: ClinicType.LOCAL_CLINIC,
      address: "45, Nehru Nagar, Sector 5",
      city: "Gurugram",
      latitude: 28.4595,
      longitude: 77.0266,
      phone: "+91-124-9876543",
    },
  });

  console.log("✅ Clinics created:", hospital.name, "|", localClinic.name);

  // ── 2. Doctor Users ──────────────────────────────────────
  const doctorUser1 = await prisma.user.create({
    data: {
      name: "Dr. Anjali Sharma",
      email: "anjali.sharma@cityhospital.com",
      phone: "+91-9801234567",
      passwordHash: "$2b$10$placeholder_hash_doctor1",
      role: Role.DOCTOR,
    },
  });

  const doctorUser2 = await prisma.user.create({
    data: {
      name: "Dr. Rajan Mehta",
      email: "rajan.mehta@sunriseclinic.com",
      phone: "+91-9812345678",
      passwordHash: "$2b$10$placeholder_hash_doctor2",
      role: Role.DOCTOR,
    },
  });

  // ── 3. Doctor Profiles ───────────────────────────────────
  const doctor1 = await prisma.doctorProfile.create({
    data: {
      userId: doctorUser1.id,
      clinicId: hospital.id,
      specialty: "Cardiology",
      consultationFee: 1200,
      slotDurationMinutes: 30,
      availableDays: "Mon,Tue,Wed,Thu,Fri",
      bio: "Senior Cardiologist with 15+ years of experience in interventional cardiology and heart failure management.",
    },
  });

  const doctor2 = await prisma.doctorProfile.create({
    data: {
      userId: doctorUser2.id,
      clinicId: localClinic.id,
      specialty: "General Physician",
      consultationFee: 500,
      slotDurationMinutes: 20,
      availableDays: "Mon,Tue,Wed,Thu,Fri,Sat",
      bio: "Experienced general physician providing comprehensive primary care and preventive medicine.",
    },
  });

  console.log("✅ Doctor profiles created:", doctor1.specialty, "|", doctor2.specialty);

  // ── 4. Receptionist User ─────────────────────────────────
  const receptionist = await prisma.user.create({
    data: {
      name: "Priya Patel",
      email: "priya.patel@cityhospital.com",
      phone: "+91-9823456789",
      passwordHash: "$2b$10$placeholder_hash_recept",
      role: Role.RECEPTIONIST,
    },
  });

  // ── 5. Patient User ──────────────────────────────────────
  const patient = await prisma.user.create({
    data: {
      name: "Amit Kumar",
      email: "amit.kumar@gmail.com",
      phone: "+91-9834567890",
      passwordHash: "$2b$10$placeholder_hash_patient",
      role: Role.PATIENT,
    },
  });

  console.log("✅ Staff & patient created:", receptionist.name, "|", patient.name);

  // ── 6. Appointment Slots ─────────────────────────────────
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const createSlotsForDoctor = async (
    doctorId: string,
    slotDuration: number,
    startDayOffset: number = 1
  ) => {
    const slots = [];

    for (let dayOffset = startDayOffset; dayOffset < startDayOffset + 5; dayOffset++) {
      const slotDate = addDays(today, dayOffset);
      // Skip weekends for simplicity
      const dow = slotDate.getDay();
      if (dow === 0 || dow === 6) continue;

      // Morning session: 9:00 – 12:00 (slots every slotDuration mins)
      const morningHours = [9, 9, 10, 10]; // rough 4 slots
      const minuteOffsets = [0, slotDuration, 0, slotDuration];

      for (let i = 0; i < morningHours.length; i++) {
        const start = setHour(slotDate, morningHours[i], minuteOffsets[i]);
        const end = new Date(start.getTime() + slotDuration * 60 * 1000);
        slots.push({ start, end });
      }
    }

    // Take up to 10 slots, mark last 2 as EMERGENCY_RESERVE
    const slotData = slots.slice(0, 10);
    const created = [];

    for (let i = 0; i < slotData.length; i++) {
      const isEmergency = i >= slotData.length - 2;
      const slot = await prisma.appointmentSlot.create({
        data: {
          doctorId,
          startTime: slotData[i].start,
          endTime: slotData[i].end,
          slotType: isEmergency ? SlotType.EMERGENCY_RESERVE : SlotType.STANDARD,
          status: SlotStatus.AVAILABLE,
        },
      });
      created.push(slot);
    }
    return created;
  };

  const slots1 = await createSlotsForDoctor(doctor1.id, 30, 1);
  const slots2 = await createSlotsForDoctor(doctor2.id, 20, 1);

  console.log(`✅ Appointment slots: ${slots1.length} for Dr. Anjali, ${slots2.length} for Dr. Rajan`);

  // ── 7. Sample Booking ────────────────────────────────────
  if (slots1.length > 0) {
    await prisma.booking.create({
      data: {
        slotId: slots1[0].id,
        patientId: patient.id,
        status: "CONFIRMED",
        primaryPreferenceTime: "Morning",
      },
    });

    // Mark the slot as BOOKED
    await prisma.appointmentSlot.update({
      where: { id: slots1[0].id },
      data: { status: SlotStatus.BOOKED },
    });
  }

  // ── 8. Sample Guest Booking ──────────────────────────────
  if (slots2.length > 1) {
    await prisma.booking.create({
      data: {
        slotId: slots2[1].id,
        guestName: "Sunita Rao",
        guestPhone: "+91-9845678901",
        guestEmail: "sunita.rao@example.com",
        status: "CONFIRMED",
        primaryPreferenceTime: "Morning",
        secondaryPreferenceTime: "Afternoon",
      },
    });

    await prisma.appointmentSlot.update({
      where: { id: slots2[1].id },
      data: { status: SlotStatus.BOOKED },
    });
  }

  // ── 9. Sample Waitlist Entry ─────────────────────────────
  await prisma.waitlistEntry.create({
    data: {
      patientId: patient.id,
      doctorId: doctor1.id,
      preferredDate: addDays(today, 3),
      status: "WAITING",
    },
  });

  console.log("✅ Sample bookings & waitlist entries created");

  // ── Summary ──────────────────────────────────────────────
  console.log("\n📊 Seed Summary:");
  console.log(`  Clinics:           2 (1 Hospital, 1 Local Clinic)`);
  console.log(`  Doctors:           2 (Cardiologist, General Physician)`);
  console.log(`  Receptionists:     1`);
  console.log(`  Patients:          1 (registered)`);
  console.log(`  Appointment Slots: ${slots1.length + slots2.length} total (4 EMERGENCY_RESERVE)`);
  console.log(`  Bookings:          2 (1 registered patient, 1 guest)`);
  console.log(`  Waitlist Entries:  1`);
  console.log("\n🎉 Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
