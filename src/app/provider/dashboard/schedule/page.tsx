import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ScheduleClient } from "./schedule-client";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Manage Schedule | SlotSync Provider",
  description: "Manage your available appointment slots.",
};

export default async function ManageSchedulePage() {
  const session = await getSession();

  // 1. Enforce Authentication & Provider Role
  if (!session || !session.userId) redirect("/login");
  if (session.role !== "DOCTOR") redirect("/dashboard");

  // 2. Fetch the Provider Profile
  const doctorProfile = await prisma.doctorProfile.findUnique({
    where: { userId: session.userId }
  });

  if (!doctorProfile) {
    return (
      <div className="container py-8 max-w-screen-2xl mx-auto">
        <div className="bg-red-50 text-red-600 p-4 rounded-lg">
          No provider profile associated with this account.
        </div>
      </div>
    );
  }

  // 3. Fetch all upcoming slots for this doctor
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingSlots = await prisma.appointmentSlot.findMany({
    where: {
      doctorId: doctorProfile.id,
      startTime: { gte: today }
    },
    include: {
      booking: {
        select: {
          id: true,
          status: true,
        }
      }
    },
    orderBy: { startTime: 'asc' }
  });

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 transition-colors duration-300 pb-12">
      
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="container px-4 md:px-8 py-6 md:py-10 max-w-screen-2xl mx-auto">
          <Link 
            href="/provider/dashboard" 
            className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400 transition-colors mb-6"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Link>
          
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white mb-2">
            Manage Schedule
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium max-w-2xl">
            Generate and manage your available appointment slots. Slots generated here will immediately become visible to patients for booking.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container px-4 md:px-8 py-8 max-w-screen-2xl mx-auto flex-1">
        <ScheduleClient initialSlots={upcomingSlots} />
      </div>
    </div>
  );
}
