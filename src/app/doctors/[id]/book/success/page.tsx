import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { CheckCircle2, Calendar as CalendarIcon, Clock, MapPin, Building, IndianRupee, ArrowRight, Home } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export async function generateMetadata() {
  return {
    title: "Appointment Confirmed | SlotSync",
  };
}

export default async function BookingSuccessPage({ 
  params,
  searchParams 
}: { 
  params: Promise<{ id: string }>,
  searchParams: Promise<{ bookingId?: string }>
}) {
  const resolvedSearchParams = await searchParams;
  const bookingId = resolvedSearchParams.bookingId;
  
  if (!bookingId) {
    notFound();
  }

  const session = await getSession();

  if (!session.isLoggedIn || session.role !== "PATIENT") {
    redirect("/login");
  }

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      slot: {
        include: {
          doctor: {
            include: {
              user: true,
              clinic: true,
            }
          }
        }
      },
      patient: true,
    }
  });

  if (!booking) {
    notFound();
  }

  // Security Check: Ensure booking belongs to authenticated patient
  if (booking.patientId !== session.userId) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 p-4">
        <Card className="max-w-md w-full shadow-lg border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/20">
          <CardContent className="pt-10 pb-8 px-6 text-center">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Unauthorized Access</h1>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              You do not have permission to view this booking receipt.
            </p>
            <Link href="/" className={buttonVariants({ variant: "outline" })}>
              Return Home
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const doctor = booking.slot.doctor;
  const startTime = booking.slot.startTime;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 transition-colors duration-300 py-12 px-4">
      <div className="container max-w-lg mx-auto">
        <div className="text-center mb-8 animate-in slide-in-from-bottom-4 fade-in duration-700">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 mb-6 shadow-inner shadow-emerald-500/20">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white mb-3">
            Appointment Confirmed!
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-lg">
            Your booking has been successfully secured.
          </p>
        </div>

        <Card className="border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden animate-in slide-in-from-bottom-8 fade-in duration-700 delay-150 fill-mode-both">
          
          <div className="bg-teal-600 px-6 py-4 text-white">
            <div className="flex justify-between items-center text-sm font-medium opacity-90">
              <span>Booking ID</span>
              <span className="uppercase tracking-wider">{booking.id.slice(0, 8)}</span>
            </div>
          </div>

          <CardContent className="p-0">
            <div className="p-6 md:p-8 space-y-6">
              
              {/* Doctor Details */}
              <div className="flex gap-4 items-start">
                <div className="h-12 w-12 rounded-full bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 flex items-center justify-center font-bold text-xl shrink-0">
                  {doctor.user.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">{doctor.user.name}</h3>
                  <p className="text-teal-600 dark:text-teal-400 text-sm font-medium">{doctor.specialty}</p>
                </div>
              </div>

              <div className="h-px bg-slate-100 dark:bg-slate-800" />

              {/* Date & Time */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Date</p>
                  <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <CalendarIcon className="h-4 w-4 text-teal-600 dark:text-teal-500" />
                    {startTime.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Time</p>
                  <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-teal-600 dark:text-teal-500" />
                    {startTime.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
                  </p>
                </div>
              </div>

              {/* Clinic */}
              <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Location</p>
                <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-2 mb-1">
                  <Building className="h-4 w-4 text-slate-400" />
                  {doctor.clinic.name}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400 flex items-start gap-2 pl-6">
                  {doctor.clinic.address}, {doctor.clinic.city}
                </p>
              </div>

              {/* Fee Summary */}
              <div className="flex justify-between items-center pt-2">
                <span className="text-slate-600 dark:text-slate-400">Consultation Fee</span>
                <span className="text-lg font-bold text-slate-900 dark:text-white flex items-center">
                  <IndianRupee className="h-5 w-5 text-slate-400 mr-0.5" />
                  {doctor.consultationFee.toLocaleString('en-IN')}
                </span>
              </div>

            </div>
          </CardContent>
          
          <CardFooter className="bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 p-6 flex flex-col gap-3">
            <Link 
              href="/dashboard" 
              className={cn(buttonVariants({ variant: "default", size: "lg" }), "w-full bg-teal-600 hover:bg-teal-700 text-white")}
            >
              View My Dashboard
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
            <Link 
              href="/" 
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "w-full")}
            >
              <Home className="mr-2 h-4 w-4" />
              Return Home
            </Link>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
