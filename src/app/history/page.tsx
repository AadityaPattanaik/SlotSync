import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { EmptyState } from "@/components/patient/empty-state";
import { History, Activity, Calendar, MapPin, IndianRupee } from "lucide-react";
import { StatusBadge } from "@/components/patient/status-badge";
import { format } from "date-fns";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function MedicalHistoryPage() {
  const session = await getSession();

  if (!session.isLoggedIn || session.role !== "PATIENT") {
    redirect("/login");
  }

  const now = new Date();

  // Fetch past/completed/cancelled appointments for medical history
  const historyBookings = await prisma.booking.findMany({
    where: {
      patientId: session.userId,
      OR: [
        { slot: { startTime: { lte: now } } },
        { status: "CANCELLED" },
        { status: "COMPLETED" },
      ],
    },
    include: {
      slot: {
        include: {
          doctor: {
            include: {
              user: true,
              clinic: true,
            },
          },
        },
      },
    },
    orderBy: {
      slot: {
        startTime: "desc",
      },
    },
  });

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="container px-4 md:px-8 py-8 md:py-10 max-w-screen-2xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-10 w-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <Activity className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Medical History
            </h1>
          </div>
          <p className="text-slate-500 dark:text-slate-400 font-medium">
            A complete record of your past consultations and appointments.
          </p>
        </div>
      </div>

      <div className="container px-4 md:px-8 py-8 max-w-screen-2xl mx-auto flex-1">
        {historyBookings.length > 0 ? (
          <div className="max-w-4xl mx-auto bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {historyBookings.map((booking) => {
                const date = format(booking.slot.startTime, "MMMM d, yyyy");
                const time = format(booking.slot.startTime, "h:mm a");
                const doctor = booking.slot.doctor;
                
                // Determine appropriate status
                let status = booking.status;
                if (status === "CONFIRMED" && booking.slot.startTime < now) {
                  status = "COMPLETED";
                }

                return (
                  <div key={booking.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center justify-between md:justify-start gap-4">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                          {doctor.user.name}
                        </h3>
                        <StatusBadge status={status as any} />
                      </div>
                      
                      <p className="text-teal-600 dark:text-teal-400 font-medium text-sm">
                        {doctor.specialty}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 text-sm text-slate-600 dark:text-slate-400">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
                          <span>{date} at {time}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
                          <span className="truncate">{doctor.clinic.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <IndianRupee className="h-4 w-4 shrink-0 text-slate-400" />
                          <span>₹{doctor.consultationFee} Consultation Fee</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center gap-3 border-t md:border-t-0 md:border-l border-slate-200 dark:border-slate-800 pt-4 md:pt-0 md:pl-6 shrink-0 w-full md:w-auto">
                      <Link href={`/doctors/${doctor.id}/book`} className="w-full md:w-auto flex-1">
                        <Button variant="default" className="w-full bg-teal-600 hover:bg-teal-700 text-white">
                          Book Again
                        </Button>
                      </Link>
                      <Link href={`/appointments/${booking.id}`} className="w-full md:w-auto flex-1">
                        <Button variant="outline" className="w-full">
                          View Details
                        </Button>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="max-w-xl mx-auto mt-12">
            <EmptyState
              icon={History}
              title="No medical history"
              description="You do not have any past consultations on record."
              actionLabel="Find a Doctor"
              actionHref="/doctors"
            />
          </div>
        )}
      </div>
    </div>
  );
}
