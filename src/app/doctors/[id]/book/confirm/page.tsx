import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { ArrowLeft, MapPin, Building, Clock, Calendar as CalendarIcon, User as UserIcon, IndianRupee, AlertCircle } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ConfirmBookingButton } from "./confirm-button";

export async function generateMetadata({ params, searchParams }: { params: Promise<{ id: string }>, searchParams: Promise<{ slotId?: string }> }) {
  const resolvedParams = await params;
  const doctor = await prisma.doctorProfile.findUnique({
    where: { id: resolvedParams.id },
    include: { user: true },
  });

  return {
    title: `Confirm Appointment with ${doctor?.user.name || 'Provider'} | SlotSync`,
  };
}

export default async function ConfirmBookingPage({ 
  params,
  searchParams 
}: { 
  params: Promise<{ id: string }>,
  searchParams: Promise<{ slotId?: string }>
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const slotId = resolvedSearchParams.slotId;
  const doctorId = resolvedParams.id;
  
  if (!slotId) {
    notFound();
  }

  // 1. Fetch data
  const session = await getSession();
  const doctor = await prisma.doctorProfile.findUnique({
    where: { id: doctorId },
    include: {
      user: true,
      clinic: true,
    },
  });

  const slot = await prisma.appointmentSlot.findUnique({
    where: { id: slotId },
  });

  if (!doctor || !slot) {
    notFound();
  }

  // 2. Validate Slot belongs to Doctor (Safety check)
  if (slot.doctorId !== doctor.id) {
    return (
      <div className="container max-w-screen-md mx-auto px-4 py-12">
        <Card className="border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/20">
          <CardContent className="p-8 text-center flex flex-col items-center">
            <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Invalid Slot</h2>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              This slot does not belong to the selected provider.
            </p>
            <Link href={`/doctors/${doctorId}`} className={buttonVariants({ variant: "outline" })}>
              Return to Provider
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // 3. Handle Slot Availability
  if (slot.status !== "AVAILABLE") {
    return (
      <div className="container max-w-screen-md mx-auto px-4 py-12">
        <Card className="border-amber-200 dark:border-amber-900/50 bg-amber-50 dark:bg-amber-950/20">
          <CardContent className="p-8 text-center flex flex-col items-center">
            <Clock className="h-12 w-12 text-amber-500 mb-4" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Slot Unavailable</h2>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              We're sorry, but this time slot is no longer available. Another patient may have just booked it.
            </p>
            <Link href={`/doctors/${doctorId}/book`} className={buttonVariants({ variant: "default", className: "bg-teal-600 hover:bg-teal-700 text-white" })}>
              Select Another Time
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // 4. Handle Auth Requirement
  if (!session.isLoggedIn) {
    // Preserve context using callbackUrl
    const callbackUrl = encodeURIComponent(`/doctors/${doctorId}/book/confirm?slotId=${slotId}`);
    return (
      <div className="container max-w-screen-md mx-auto px-4 py-12">
        <Card className="border-slate-200 dark:border-slate-800">
          <CardContent className="p-12 text-center flex flex-col items-center">
            <div className="h-16 w-16 bg-teal-100 dark:bg-teal-900/30 rounded-full flex items-center justify-center mb-6">
              <UserIcon className="h-8 w-8 text-teal-600 dark:text-teal-400" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">Sign In Required</h2>
            <p className="text-slate-600 dark:text-slate-400 mb-8 max-w-md">
              You need to sign in to a patient account to complete this booking. We've saved your selected slot.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link 
                href={`/login?callbackUrl=${callbackUrl}`} 
                className={cn(buttonVariants({ size: "lg" }), "min-w-[140px] font-semibold bg-teal-600 hover:bg-teal-700 text-white")}
              >
                Sign In
              </Link>
              <Link 
                href={`/register?callbackUrl=${callbackUrl}`} 
                className={cn(buttonVariants({ size: "lg", variant: "outline" }), "min-w-[140px] font-semibold")}
              >
                Create Account
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (session.role !== "PATIENT") {
    return (
      <div className="container max-w-screen-md mx-auto px-4 py-12">
        <Card className="border-slate-200 dark:border-slate-800">
          <CardContent className="p-8 text-center flex flex-col items-center">
            <AlertCircle className="h-12 w-12 text-slate-400 mb-4" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Unauthorized Role</h2>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              Only patient accounts can book appointments through this interface. You are currently signed in as a {session.role.toLowerCase()}.
            </p>
            <Link href="/" className={buttonVariants({ variant: "outline" })}>
              Return Home
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Helper for native formatting
  const startTime = slot.startTime; // Note: Prisma returns Date objects for DateTime fields

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 pb-20 md:pb-12 transition-colors duration-300">
      
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 mb-8">
        <div className="container px-4 md:px-8 py-6 max-w-screen-md mx-auto">
          <Link 
            href={`/doctors/${doctorId}/book`}
            className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400 transition-colors mb-2"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Change Date & Time
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-2">
            Review Appointment
          </h1>
        </div>
      </div>

      <div className="container px-4 md:px-8 max-w-screen-md mx-auto space-y-6">
        
        {/* Patient Info Card */}
        <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-900/50">
            <CardTitle className="text-lg font-bold flex items-center text-slate-900 dark:text-white">
              <UserIcon className="h-5 w-5 mr-2 text-teal-600 dark:text-teal-400" />
              Patient Details
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5">
            <p className="font-medium text-slate-900 dark:text-white text-lg">{session.name}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Booking for yourself</p>
          </CardContent>
        </Card>

        {/* Doctor & Clinic Info Card */}
        <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-900/50">
            <CardTitle className="text-lg font-bold text-slate-900 dark:text-white">
              Provider & Location
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 space-y-4">
            <div>
              <p className="font-bold text-slate-900 dark:text-white text-lg">{doctor.user.name}</p>
              <p className="text-teal-600 dark:text-teal-400 text-sm font-medium">{doctor.specialty}</p>
            </div>
            
            <div className="flex items-start gap-3 text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg border border-slate-100 dark:border-slate-800/50">
              <Building className="h-5 w-5 mt-0.5 shrink-0 text-slate-400" />
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">{doctor.clinic.name}</p>
                <p className="text-sm mt-1 flex items-start gap-1">
                  <MapPin className="h-4 w-4 shrink-0 inline mt-0.5 text-slate-400" /> 
                  <span>{doctor.clinic.address}, {doctor.clinic.city}</span>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Date & Time Info Card */}
        <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-900/50">
            <CardTitle className="text-lg font-bold text-slate-900 dark:text-white">
              Schedule & Fees
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                    <CalendarIcon className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider">Date</p>
                    <p className="font-bold text-slate-900 dark:text-white">
                      {startTime.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                    <Clock className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider">Time</p>
                    <p className="font-bold text-slate-900 dark:text-white">
                      {startTime.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-center sm:border-l sm:border-slate-100 dark:sm:border-slate-800 sm:pl-6">
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider mb-1">Consultation Fee</p>
                <div className="text-3xl font-bold text-slate-900 dark:text-white flex items-center">
                  <IndianRupee className="h-6 w-6 text-slate-400 mr-1" />
                  {doctor.consultationFee.toLocaleString('en-IN')}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">To be paid at clinic</p>
              </div>

            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="pt-4 flex flex-col sm:flex-row justify-end gap-3 pb-8">
          <Link 
            href={`/doctors/${doctorId}/book`}
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "w-full sm:w-auto font-medium")}
          >
            Cancel
          </Link>
          <ConfirmBookingButton doctorId={doctorId} slotId={slotId} />
        </div>

      </div>
    </div>
  );
}
