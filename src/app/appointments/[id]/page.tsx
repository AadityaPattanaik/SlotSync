import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Calendar, Clock, MapPin, User, Stethoscope, Building2, Receipt } from "lucide-react";
import { StatusBadge, AppointmentStatus } from "@/components/patient/status-badge";
import { CancelButton } from "@/components/patient/cancel-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";

export default async function AppointmentDetailsPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const session = await getSession();

  if (!session.isLoggedIn || session.role !== "PATIENT") {
    redirect("/login");
  }

  const booking = await prisma.booking.findUnique({
    where: {
      id: params.id,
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
  });

  if (!booking) {
    return (
      <div className="container px-4 py-8 max-w-screen-md mx-auto">
        <h1 className="text-2xl font-bold">Appointment Not Found</h1>
        <p className="mt-4">The requested appointment could not be found or you do not have permission to view it.</p>
        <Link href="/appointments" className="mt-4 block">
          <Button variant="outline">Back to Appointments</Button>
        </Link>
      </div>
    );
  }

  // Double check authorization
  if (booking.patientId !== session.userId) {
    redirect("/appointments");
  }

  const now = new Date();
  const date = new Intl.DateTimeFormat("en-US", { dateStyle: "long" }).format(booking.slot.startTime);
  const startTime = new Intl.DateTimeFormat("en-US", { timeStyle: "short" }).format(booking.slot.startTime);
  const endTime = new Intl.DateTimeFormat("en-US", { timeStyle: "short" }).format(booking.slot.endTime);

  let status: AppointmentStatus = "UPCOMING";
  
  if (booking.status === "CANCELLED") {
    status = "CANCELLED";
  } else if (booking.status === "COMPLETED") {
    status = "COMPLETED";
  } else if (booking.status === "CONFIRMED") {
    if (booking.slot.status === "PENDING_TRANSFER") {
      status = "ACTION_REQUIRED";
    } else if (booking.slot.startTime < now) {
      status = "COMPLETED";
    } else {
      status = "UPCOMING";
    }
  }

  const canCancel = status === "UPCOMING";

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 transition-colors duration-300 pb-12">
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="container px-4 md:px-8 py-6 max-w-screen-md mx-auto">
          <Link 
            href="/appointments" 
            className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white mb-6 transition-colors"
          >
            <ChevronLeft className="mr-1 h-4 w-4" />
            Back to Appointments
          </Link>
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Appointment Details
            </h1>
            <StatusBadge status={status} />
          </div>
        </div>
      </div>

      <div className="container px-4 md:px-8 pt-8 max-w-screen-md mx-auto flex-1">
        {status === "ACTION_REQUIRED" && (
          <div className="mb-8 p-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 rounded-xl">
            <h2 className="text-xl font-bold text-red-700 dark:text-red-400 mb-2">Emergency Alert: Action Required</h2>
            <p className="text-slate-700 dark:text-slate-300 mb-4">
              Your doctor has marked themselves as currently unavailable due to an emergency. This appointment can no longer proceed as scheduled.
            </p>
            <div className="flex gap-4">
              <Link href={`/doctors`} className={buttonVariants({ variant: "destructive" })}>
                Find Another Doctor
              </Link>
            </div>
          </div>
        )}

        <Card className="border-slate-200/60 dark:border-slate-800/60 shadow-sm bg-white dark:bg-slate-900">
          <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800/50">
            <CardTitle className="text-lg flex items-center gap-2">
              <Calendar className="h-5 w-5 text-teal-600 dark:text-teal-400" />
              Schedule Information
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Date</p>
                <p className="font-semibold text-slate-900 dark:text-white">{date}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Time</p>
                <p className="font-semibold text-slate-900 dark:text-white">{startTime} - {endTime}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Booking ID</p>
                <p className="font-semibold text-slate-900 dark:text-white uppercase text-sm">{booking.id.split("").reverse().join("").slice(0, 8)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mt-6 border-slate-200/60 dark:border-slate-800/60 shadow-sm bg-white dark:bg-slate-900">
          <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800/50">
            <CardTitle className="text-lg flex items-center gap-2">
              <Stethoscope className="h-5 w-5 text-teal-600 dark:text-teal-400" />
              Doctor Details
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="flex flex-col gap-6">
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 rounded-full bg-teal-50 dark:bg-teal-900/20 flex items-center justify-center shrink-0">
                  <User className="h-6 w-6 text-teal-600 dark:text-teal-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                    {booking.slot.doctor.user.name}
                  </h3>
                  <p className="text-teal-600 dark:text-teal-400 font-medium">
                    {booking.slot.doctor.specialty}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400">
                    <Building2 className="h-4 w-4" />
                    Clinic / Hospital
                  </div>
                  <p className="font-semibold text-slate-900 dark:text-white">{booking.slot.doctor.clinic.name}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{booking.slot.doctor.clinic.address}, {booking.slot.doctor.clinic.city}</p>
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400">
                    <Receipt className="h-4 w-4" />
                    Consultation Fee
                  </div>
                  <p className="font-semibold text-slate-900 dark:text-white">₹{booking.slot.doctor.consultationFee}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Payable at clinic</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {canCancel ? (
          <div className="mt-8">
            <CancelButton bookingId={booking.id} />
          </div>
        ) : (
          <div className="mt-8">
            <Link href={`/doctors/${booking.slot.doctorId}/book`}>
              <Button variant="default" size="lg" className="w-full sm:w-auto bg-teal-600 hover:bg-teal-700 text-white shadow-md shadow-teal-500/20">
                Book Again
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
