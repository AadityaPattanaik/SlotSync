import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { AppointmentCard } from "@/components/patient/appointment-card";
import { EmptyState } from "@/components/patient/empty-state";
import { DoctorCard } from "@/components/patient/doctor-card";
import PreferencesClient from "@/app/profile/preferences-client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Calendar as CalendarIcon, FileText, Search, Activity, History } from "lucide-react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { format } from "date-fns";
import { StatusBadge } from "@/components/patient/status-badge";

export default async function PatientDashboard() {
  const session = await getSession();

  // Enforce authentication and role
  if (!session || !session.userId) {
    redirect("/login");
  }
  
  if (session.role !== "PATIENT") {
    // If provider tries to access, redirect to their dashboard or home
    redirect("/");
  }

  const now = new Date();

  // 1. Fetch upcoming appointments
  const upcomingBookings = await prisma.booking.findMany({
    where: {
      patientId: session.userId,
      slot: {
        startTime: { gt: now }
      },
      status: { not: "CANCELLED" }
    },
    include: {
      slot: {
        include: {
          doctor: {
            include: { user: true, clinic: true }
          }
        }
      }
    },
    orderBy: { slot: { startTime: 'asc' } },
    take: 2
  });

  // 2. Fetch past/recent appointments (replacing mock medical records)
  const pastBookings = await prisma.booking.findMany({
    where: {
      patientId: session.userId,
      OR: [
        { slot: { startTime: { lte: now } } },
        { status: "CANCELLED" },
        { status: "COMPLETED" }
      ]
    },
    include: {
      slot: {
        include: {
          doctor: {
            include: { user: true, clinic: true }
          }
        }
      }
    },
    orderBy: { slot: { startTime: 'desc' } },
    take: 3
  });

  // 3. Fetch "Recommended" Doctors (simple available doctors list for Phase 3)
  const recommendedDoctors = await prisma.doctorProfile.findMany({
    take: 3,
    include: { user: true, clinic: true }
  });

  const hasUpcomingAppointments = upcomingBookings.length > 0;
  const hasPastAppointments = pastBookings.length > 0;

  // 4. Fetch data for preferences
  const preferences = await prisma.patientPreference.findMany({
    where: { patientId: session.userId },
    orderBy: { createdAt: "asc" },
  });

  const doctorsData = await prisma.doctorProfile.findMany({
    include: { user: true },
  });
  const doctorsList = doctorsData.map((d) => ({ 
    id: d.id, 
    name: d.user.name.startsWith("Dr.") ? d.user.name : `Dr. ${d.user.name}` 
  }));

  const clinicsData = await prisma.clinic.findMany();
  const clinicsList = clinicsData.map((c) => ({ id: c.id, name: c.name }));
  const specialtiesList = Array.from(new Set(doctorsData.map((d) => d.specialty)));
  
  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      
      {/* Page Header / Welcome */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="container px-4 md:px-8 py-8 md:py-10 max-w-screen-2xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Good morning, {session.name || "Patient"}
              </h1>
              <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">
                Here is your health overview for today.
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <Link href="/doctors" className={buttonVariants()}>
                <Search className="mr-2 h-4 w-4" />
                Find a Doctor
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Dashboard Content */}
      <div className="container px-4 md:px-8 py-8 max-w-screen-2xl mx-auto flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Column (2/3 width on lg) */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Upcoming Appointments Section */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <CalendarIcon className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                  Upcoming Appointments
                </h2>
                <Link href="/appointments" className="text-sm font-medium text-teal-600 dark:text-teal-400 hover:underline">
                  View all
                </Link>
              </div>
              
              {hasUpcomingAppointments ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {upcomingBookings.map((booking) => {
                    let displayStatus = booking.status as any;
                    if (booking.slot.status === "PENDING_TRANSFER") {
                      displayStatus = "ACTION_REQUIRED";
                    }

                    return (
                      <AppointmentCard
                        key={booking.id}
                        id={booking.id}
                        doctorName={booking.slot.doctor.user.name || "Unknown Doctor"}
                        specialty={booking.slot.doctor.specialty || "General Practice"}
                        hospital={booking.slot.doctor.clinic?.name || "Independent Clinic"}
                        date={format(booking.slot.startTime, "MMM d, yyyy")}
                        time={format(booking.slot.startTime, "h:mm a")}
                        status={displayStatus}
                      />
                    );
                  })}
                </div>
              ) : (
                <EmptyState
                  icon={CalendarIcon}
                  title="No upcoming appointments"
                  description="You don't have any appointments scheduled in the near future."
                  actionLabel="Book an Appointment"
                  actionHref="/doctors"
                />
              )}
            </section>

            {/* Past Appointments Section (Replaced Mock Health Records) */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <History className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  Recent Appointments
                </h2>
                <Link href="/appointments" className="text-sm font-medium text-teal-600 dark:text-teal-400 hover:underline">
                  View all history
                </Link>
              </div>
              
              {hasPastAppointments ? (
                <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {pastBookings.map((booking) => (
                      <div key={booking.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors gap-4">
                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 rounded-full bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center shrink-0">
                            <Activity className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                          </div>
                          <div>
                            <p className="font-semibold text-sm text-slate-900 dark:text-white">
                              Consultation with {booking.slot.doctor.user.name}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              {format(booking.slot.startTime, "MMM d, yyyy")} • {booking.slot.doctor.clinic?.name || "Independent Clinic"}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto">
                          <StatusBadge status={booking.status} />
                          <Link href={`/appointments/${booking.id}`} className={buttonVariants({ variant: "ghost", size: "sm", className: "text-teal-600 dark:text-teal-400" })}>
                            Details
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              ) : (
                <EmptyState
                  icon={History}
                  title="No recent appointments"
                  description="Your past appointment history will appear here."
                />
              )}
            </section>
            
          </div>

          {/* Sidebar Column (1/3 width on lg) */}
          <div className="space-y-8">
            
            {/* Preferences Section */}
            <section>
              <PreferencesClient 
                preferences={preferences} 
                doctors={doctorsList} 
                clinics={clinicsList} 
                specialties={specialtiesList} 
              />
            </section>

            {/* Recommended Doctors (Phase 3 Simple Listing) */}
            <section>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">
                Available Doctors
              </h2>
              <div className="flex flex-col gap-4">
                {recommendedDoctors.length > 0 ? (
                  recommendedDoctors.map((doc) => (
                    <DoctorCard
                      key={doc.id}
                      id={doc.id}
                      name={doc.user.name || "Unknown Doctor"}
                      specialty={doc.specialty || "General Practice"}
                      hospital={doc.clinic?.name || "Independent Clinic"}
                      isAvailable={true}
                      nextAvailable="Check schedule"
                    />
                  ))
                ) : (
                  <Card className="p-6 text-center border-dashed">
                    <p className="text-sm text-slate-500">No doctors available at the moment.</p>
                  </Card>
                )}
              </div>
            </section>

          </div>
        </div>
      </div>
    </div>
  );
}
