import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ScheduleList } from "@/components/provider/schedule-list";
import { CalendarDays, AlertCircle } from "lucide-react";

export default async function ScheduleManagementPage() {
  const session = await getSession();

  // 1. Enforce Authentication & Provider Role
  if (!session || !session.isLoggedIn) redirect("/login");
  
  if (session.role === "PATIENT") {
    redirect("/dashboard");
  }

  // Handle RECEPTIONIST Limitation (per schema)
  if (session.role === "RECEPTIONIST") {
    return (
      <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
        <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
          <div className="container px-4 md:px-8 py-8 max-w-screen-2xl mx-auto">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
              <CalendarDays className="h-8 w-8 text-teal-600 dark:text-teal-400" />
              Schedule Management
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">
              Receptionist View
            </p>
          </div>
        </div>
        <div className="container px-4 md:px-8 py-12 max-w-screen-2xl mx-auto flex-1">
          <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-lg p-6 flex flex-col md:flex-row items-center gap-4 text-amber-800 dark:text-amber-200 max-w-3xl">
            <AlertCircle className="w-8 h-8 shrink-0" />
            <div>
              <h3 className="font-bold text-lg mb-1">Configuration Required</h3>
              <p className="text-sm opacity-90">
                Your Receptionist account is not currently linked to a specific Clinic or Doctor profile in the system architecture. 
                Full schedule management access is restricted until this association is configured. Please log in as a Doctor to view and manage private schedules.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. Fetch the Provider Profile (for DOCTOR)
  const doctorProfile = await prisma.doctorProfile.findUnique({
    where: { userId: session.userId! },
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

  // 3. Fetch Provider's Slots (All upcoming slots)
  // We fetch a generous amount or limit to upcoming weeks
  const today = new Date();
  today.setHours(0, 0, 0, 0);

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
    // Fetch up to 100 slots to build a solid list (in a real app we'd paginate or filter by month)
    take: 100
  });

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      
      {/* Page Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="container px-4 md:px-8 py-8 max-w-screen-2xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
                <CalendarDays className="h-8 w-8 text-teal-600 dark:text-teal-400" />
                Schedule Management
              </h1>
              <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">
                {doctorProfile.clinic.name} • Private Schedule
              </p>
            </div>
            
            {/* Note: Slot mutation actions (Create, Edit) go here in Phase 4.3 */}
            <div className="flex items-center gap-3 opacity-50 cursor-not-allowed text-sm text-slate-500 bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-md border border-slate-200 dark:border-slate-700">
              Schedule editing available in Phase 4.3
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container px-4 md:px-8 py-8 max-w-screen-2xl mx-auto flex-1">
        <ScheduleList slots={upcomingSlots} />
      </div>
    </div>
  );
}
