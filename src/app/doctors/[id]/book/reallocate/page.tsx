import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { Clock, Calendar as CalendarIcon, MapPin, Building, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { ClaimSlotClient } from "./claim-slot-client";

export default async function ReallocatePage({ 
  params,
  searchParams
}: { 
  params: Promise<{ id: string }>,
  searchParams: Promise<{ slotId?: string }>
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  
  const doctorId = resolvedParams.id;
  const slotId = resolvedSearchParams.slotId;

  if (!slotId) {
    notFound();
  }

  const session = await getSession();
  
  if (!session.isLoggedIn || session.role !== "PATIENT") {
    redirect("/login");
  }

  const slot = await prisma.appointmentSlot.findUnique({
    where: { id: slotId },
    include: {
      doctor: {
        include: {
          user: true,
          clinic: true
        }
      }
    }
  });

  if (!slot || slot.doctorId !== doctorId) {
    notFound();
  }

  const slotDate = new Date(slot.startTime);
  slotDate.setHours(0, 0, 0, 0);
  const nextDay = new Date(slotDate);
  nextDay.setDate(nextDay.getDate() + 1);

  // Check waitlist entry
  const waitlistEntry = await prisma.waitlistEntry.findFirst({
    where: {
      patientId: session.userId,
      doctorId: doctorId,
      preferredDate: {
        gte: slotDate,
        lt: nextDay
      },
      status: { in: ["WAITING", "NOTIFIED"] }
    }
  });

  if (!waitlistEntry) {
    return (
      <div className="container py-20 max-w-lg mx-auto text-center">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Waitlist Entry Not Found</h1>
        <p className="text-slate-600 dark:text-slate-400 mb-8">
          We couldn't find an active waitlist entry for you for this doctor on this date.
        </p>
        <Link href={`/doctors/${doctorId}`} className="text-teal-600 hover:underline">
          Return to Doctor Profile
        </Link>
      </div>
    );
  }

  const isAvailable = slot.status === "AVAILABLE";

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 py-8 px-4">
      <div className="container max-w-lg mx-auto">
        
        <Link
          href={`/doctors/${doctorId}`}
          className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400 transition-colors mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Profile
        </Link>

        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 md:p-8">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2 text-center">
            Earlier Slot Available!
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-center mb-8">
            This slot became available from the waitlist you joined.
          </p>

          <div className="space-y-4">
            <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
              <CalendarIcon className="h-5 w-5 text-teal-600 dark:text-teal-400" />
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Date</p>
                <p className="font-semibold text-slate-900 dark:text-white">
                  {slot.startTime.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
              <Clock className="h-5 w-5 text-teal-600 dark:text-teal-400" />
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Time</p>
                <p className="font-semibold text-slate-900 dark:text-white">
                  {slot.startTime.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })} - {slot.endTime.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
              <Building className="h-5 w-5 text-teal-600 dark:text-teal-400 mt-1" />
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Doctor & Clinic</p>
                <p className="font-semibold text-slate-900 dark:text-white">
                  {slot.doctor.user.name}
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-300">
                  {slot.doctor.clinic.name}
                </p>
                <div className="flex items-center gap-1 mt-1 text-sm text-slate-500 dark:text-slate-400">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{slot.doctor.clinic.city}</span>
                </div>
              </div>
            </div>
          </div>

          {!isAvailable ? (
            <div className="mt-8 p-4 bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 rounded-xl text-center font-medium border border-amber-200 dark:border-amber-800">
              This slot is no longer available. Another patient may have claimed it.
            </div>
          ) : (
            <ClaimSlotClient slotId={slotId} />
          )}

        </div>
      </div>
    </div>
  );
}
