import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { AppointmentCard } from "@/components/patient/appointment-card";
import { EmptyState } from "@/components/patient/empty-state";
import { Calendar as CalendarIcon, History } from "lucide-react";
import { AppointmentStatus } from "@/components/patient/status-badge";
import { format } from "date-fns";

export default async function AppointmentsPage() {
  const session = await getSession();

  if (!session.isLoggedIn || session.role !== "PATIENT") {
    redirect("/login");
  }

  const now = new Date();

  // 1. Fetch upcoming appointments
  const upcomingBookings = await prisma.booking.findMany({
    where: {
      patientId: session.userId,
      status: { not: "CANCELLED" },
      slot: {
        startTime: { gt: now },
      },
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
        startTime: "asc",
      },
    },
  });

  // 2. Fetch past appointments (and cancelled)
  const pastBookings = await prisma.booking.findMany({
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
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            My Appointments
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">
            Manage your upcoming and past appointments.
          </p>
        </div>
      </div>

      <div className="container px-4 md:px-8 py-8 max-w-screen-2xl mx-auto flex-1 space-y-12">
        
        {/* UPCOMING APPOINTMENTS SECTION */}
        <section>
          <div className="flex items-center gap-2 mb-6">
            <CalendarIcon className="w-6 h-6 text-teal-600 dark:text-teal-400" />
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Upcoming Appointments</h2>
          </div>

          {upcomingBookings.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {upcomingBookings.map((booking) => {
                const date = format(booking.slot.startTime, "MMM d, yyyy");
                const time = format(booking.slot.startTime, "h:mm a");
                
                // All non-cancelled future appointments are UPCOMING from the patient's perspective
                const status: AppointmentStatus = "UPCOMING";
                
                return (
                  <AppointmentCard
                    key={booking.id}
                    id={booking.id}
                    doctorName={booking.slot.doctor.user.name}
                    specialty={booking.slot.doctor.specialty}
                    hospital={booking.slot.doctor.clinic.name}
                    date={date}
                    time={time}
                    status={status}
                    doctorId={booking.slot.doctorId}
                  />
                );
              })}
            </div>
          ) : (
            <div className="max-w-xl">
              <EmptyState
                icon={CalendarIcon}
                title="No upcoming appointments"
                description="You don't have any future appointments scheduled."
                actionLabel="Find a Doctor"
                actionHref="/doctors"
              />
            </div>
          )}
        </section>

        {/* PAST APPOINTMENTS SECTION */}
        <section>
          <div className="flex items-center gap-2 mb-6">
            <History className="w-6 h-6 text-slate-600 dark:text-slate-400" />
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Past & Cancelled</h2>
          </div>

          {pastBookings.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 opacity-80">
              {pastBookings.map((booking) => {
                const date = format(booking.slot.startTime, "MMM d, yyyy");
                const time = format(booking.slot.startTime, "h:mm a");
                
                let status: AppointmentStatus = "COMPLETED";
                if (booking.status === "CANCELLED") status = "CANCELLED";
                
                return (
                  <AppointmentCard
                    key={booking.id}
                    id={booking.id}
                    doctorName={booking.slot.doctor.user.name}
                    specialty={booking.slot.doctor.specialty}
                    hospital={booking.slot.doctor.clinic.name}
                    date={date}
                    time={time}
                    status={status}
                    doctorId={booking.slot.doctorId}
                  />
                );
              })}
            </div>
          ) : (
            <p className="text-slate-500 italic">No past appointments found.</p>
          )}
        </section>

      </div>
    </div>
  );
}
