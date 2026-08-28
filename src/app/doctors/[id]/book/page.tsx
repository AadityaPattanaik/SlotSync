import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ArrowLeft, Stethoscope, MapPin, Building } from "lucide-react";
import { SlotSelectionClient, SerializedSlot, GroupedSlots } from "./slot-selection-client";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const doctor = await prisma.doctorProfile.findUnique({
    where: { id: resolvedParams.id },
    include: { user: true },
  });

  if (!doctor) {
    return { title: "Provider Not Found | SlotSync" };
  }

  return {
    title: `Book Appointment with ${doctor.user.name} | SlotSync`,
  };
}

export default async function BookAppointmentPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;

  // Cache invalidation comment to resolve dev server 404 issue
  // Fetch doctor with related clinic and user info
  const doctor = await prisma.doctorProfile.findUnique({
    where: { id: resolvedParams.id },
    include: {
      user: true,
      clinic: true,
    },
  });

  if (!doctor) {
    notFound();
  }

  // Fetch upcoming slots for this doctor
  const now = new Date();
  const rawSlots = await prisma.appointmentSlot.findMany({
    where: {
      doctorId: doctor.id,
      startTime: {
        gte: now,
      }
    },
    orderBy: {
      startTime: 'asc'
    }
  });

  // Group slots by date string (YYYY-MM-DD)
  const groupedSlots: GroupedSlots = {};

  rawSlots.forEach((slot) => {
    // Format the date based on local time (or UTC depending on requirements, here using UTC for simplicity)
    // To ensure strict matching without timezone shift bugs during rendering, we use ISO strings
    const dateStr = slot.startTime.toISOString().split('T')[0];

    if (!groupedSlots[dateStr]) {
      groupedSlots[dateStr] = [];
    }

    groupedSlots[dateStr].push({
      id: slot.id,
      startTime: slot.startTime.toISOString(),
      endTime: slot.endTime.toISOString(),
      status: slot.status,
    });
  });

  // Extract available dates and sort them
  const availableDates = Object.keys(groupedSlots).sort();

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 transition-colors duration-300">

      {/* Header Context Area */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="container px-4 md:px-8 py-6 max-w-screen-md mx-auto">
          <Link
            href={`/doctors/${doctor.id}`}
            className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400 transition-colors mb-6"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Profile
          </Link>

          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-100 to-blue-100 dark:from-teal-900/40 dark:to-blue-900/40 text-teal-700 dark:text-teal-300 shadow-inner shrink-0">
              <Stethoscope className="h-8 w-8 opacity-70" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {doctor.user.name}
              </h1>
              <p className="text-teal-600 dark:text-teal-400 font-medium text-sm mb-1">
                {doctor.specialty}
              </p>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Building className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate max-w-[200px] sm:max-w-xs">{doctor.clinic.name}</span>
                <span className="mx-1">•</span>
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span>{doctor.clinic.city}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Interface */}
      <div className="container px-4 md:px-8 py-8 max-w-screen-md mx-auto">
        {!doctor.isAvailable ? (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 rounded-xl p-8 text-center">
            <h2 className="text-xl font-bold text-red-700 dark:text-red-400 mb-2">Provider Currently Unavailable</h2>
            <p className="text-slate-600 dark:text-slate-300">
              {doctor.user.name} is currently unavailable for new appointments due to an unexpected schedule change. Please check back later or choose another provider.
            </p>
          </div>
        ) : (
          <SlotSelectionClient
            doctorId={doctor.id}
            groupedSlots={groupedSlots}
            availableDates={availableDates}
          />
        )}
      </div>

    </div>
  );
}
