import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { format } from "date-fns";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Clock, User as UserIcon } from "lucide-react";
import { StatusBadge } from "@/components/patient/status-badge";

import { AvailabilityToggle } from "@/components/provider/availability-toggle";

export default async function ProviderDashboard() {
  const session = await getSession();

  // 1. Enforce Authentication & Provider Role
  if (!session || !session.userId) redirect("/login");
  if (session.role !== "DOCTOR") redirect("/dashboard");

  // 2. Fetch the Provider Profile
  const doctorProfile = await prisma.doctorProfile.findUnique({
    where: { userId: session.userId },
    include: { clinic: true }
  });

  if (!doctorProfile) {
    return (
      <div className="container py-8 max-w-screen-2xl mx-auto">
        <div className="bg-red-50 text-red-600 p-4 rounded-lg">
          No provider profile associated with this account. Please contact the administrator.
        </div>
      </div>
    );
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // 3. Fetch Provider's Slots & Bookings
  const upcomingSlots = await prisma.appointmentSlot.findMany({
    where: {
      doctorId: doctorProfile.id,
      startTime: { gte: today }
    },
    include: {
      booking: {
        include: { patient: true }
      }
    },
    orderBy: { startTime: 'asc' },
    take: 30
  });

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      
      {/* Provider Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="container px-4 md:px-8 py-8 max-w-screen-2xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {session.name}
              </h1>
              <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">
                {doctorProfile.clinic.name} • {doctorProfile.specialty}
              </p>
            </div>
            
            <div className="w-full md:w-auto min-w-[280px]">
              <AvailabilityToggle initialIsAvailable={doctorProfile.isAvailable} />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container px-4 md:px-8 py-8 max-w-screen-2xl mx-auto flex-1">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Upcoming Schedule</h2>
          <Link href="/provider/dashboard/schedule" className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white px-4 py-2 rounded-md text-sm font-medium transition-colors">
            Manage Schedule
          </Link>
        </div>

        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {upcomingSlots.map(slot => (
            <Card key={slot.id} className="border-slate-200 dark:border-slate-800 shadow-sm">
              <CardHeader className="p-4 pb-2">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                    {format(slot.startTime, "MMM d, h:mm a")}
                  </span>
                  {slot.status === "BOOKED" && slot.booking ? (
                    <StatusBadge status={slot.booking.status === "CONFIRMED" ? "CONFIRMED" : slot.booking.status === "COMPLETED" ? "COMPLETED" : "CANCELLED"} className="scale-90" />
                  ) : slot.status === "AVAILABLE" ? (
                    <div className="inline-flex h-5 items-center justify-center rounded-full border border-emerald-200 bg-emerald-100 px-2 text-[10px] font-medium text-emerald-700">Available</div>
                  ) : (
                    <div className="inline-flex h-5 items-center justify-center rounded-full border border-slate-200 bg-slate-100 px-2 text-[10px] font-medium text-slate-700">{slot.status}</div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-2">
                {slot.booking ? (
                  <div className="flex flex-col gap-1 mt-2">
                    <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                      <UserIcon className="w-4 h-4 shrink-0 text-slate-400" />
                      <span className="font-medium text-sm truncate">
                        {slot.booking.patient?.name || slot.booking.guestName || "Guest Patient"}
                      </span>
                    </div>
                    {slot.booking.status === "CANCELLED" && (
                      <p className="text-xs text-red-500 mt-1">This appointment was cancelled.</p>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 mt-2 text-slate-500 dark:text-slate-400">
                    <div className="w-4 h-4 rounded-full border border-dashed border-slate-300 dark:border-slate-600 shrink-0" />
                    <span className="text-sm italic">Slot available for booking</span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
          
          {upcomingSlots.length === 0 && (
            <div className="col-span-full p-12 text-center text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
              No upcoming slots configured in your schedule.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
