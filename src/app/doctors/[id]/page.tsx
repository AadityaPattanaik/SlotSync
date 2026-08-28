import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ArrowLeft, MapPin, Stethoscope, Clock, CheckCircle2, Building, IndianRupee } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const doctor = await prisma.doctorProfile.findUnique({
    where: { id: resolvedParams.id },
    include: { user: true },
  });

  if (!doctor) {
    return { title: "Provider Not Found | SlotSync" };
  }

  return {
    title: `${doctor.user.name} - ${doctor.specialty} | SlotSync`,
    description: `Book an appointment with ${doctor.user.name}, ${doctor.specialty} at SlotSync.`,
  };
}

export default async function DoctorProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const doctor = await prisma.doctorProfile.findUnique({
    where: { id: resolvedParams.id },
    include: {
      user: true,
      clinic: true,
    },
  });

  if (!doctor) {
    notFound();
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 transition-colors duration-300 pb-12">
      {/* Header Area */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="container px-4 md:px-8 py-6 md:py-10 max-w-screen-lg mx-auto">
          <Link 
            href="/doctors" 
            className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400 transition-colors mb-6"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Doctors
          </Link>
          
          <div className="flex flex-col md:flex-row md:items-start gap-6 md:gap-8">
            <div className="flex items-center justify-center w-24 h-24 md:w-32 md:h-32 rounded-3xl bg-gradient-to-br from-teal-100 to-blue-100 dark:from-teal-900/40 dark:to-blue-900/40 text-teal-700 dark:text-teal-300 shadow-inner shrink-0">
              <Stethoscope className="h-12 w-12 md:h-16 md:w-16 opacity-70" />
            </div>
            
            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white mb-2">
                {doctor.user.name}
              </h1>
              <p className="text-xl text-teal-600 dark:text-teal-400 font-medium mb-4">
                {doctor.specialty}
              </p>
              
              <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full">
                  <Building className="h-4 w-4 text-slate-500" />
                  <span>{doctor.clinic.name}</span>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full">
                  <MapPin className="h-4 w-4 text-slate-500" />
                  <span>{doctor.clinic.city}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="container px-4 md:px-8 py-8 max-w-screen-lg mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column - Details */}
          <div className="lg:col-span-2 space-y-8">
            <section>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">About</h2>
              <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
                <CardContent className="p-6">
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    {doctor.bio || "No professional biography available for this provider at the moment."}
                  </p>
                </CardContent>
              </Card>
            </section>
            
            <section>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Clinic Location</h2>
              <Card className="border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="p-6">
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-1">
                    {doctor.clinic.name}
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 capitalize mb-4">
                    {doctor.clinic.type.toLowerCase().replace('_', ' ')}
                  </p>
                  
                  <div className="flex flex-col gap-3 text-sm text-slate-600 dark:text-slate-300">
                    <div className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 shrink-0 text-slate-400 mt-0.5" />
                      <span>{doctor.clinic.address}, {doctor.clinic.city}</span>
                    </div>
                    {/* Visual map placeholder */}
                    <div className="mt-2 w-full h-48 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center border border-slate-200 dark:border-slate-700">
                      <span className="text-slate-400 dark:text-slate-500 flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        Map View (Phase 6)
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            </section>
          </div>

          {/* Right Column - Sticky Booking Card */}
          <div className="space-y-6">
            <div className="sticky top-6">
              <Card className="border-slate-200 dark:border-slate-800 shadow-md">
                <CardHeader className="p-6 pb-4 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Consultation Fee</span>
                    <span className="text-xl font-bold text-slate-900 dark:text-white flex items-center">
                      <IndianRupee className="h-5 w-5 text-slate-400 mr-0.5" />
                      {doctor.consultationFee.toLocaleString('en-IN', { style: 'currency', currency: 'INR' }).replace('₹', '')}
                    </span>
                  </div>
                </CardHeader>
                
                <CardContent className="p-6 space-y-6">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                      <Clock className="h-5 w-5 text-teal-600 dark:text-teal-400 shrink-0" />
                      <span>
                        <strong className="font-semibold text-slate-900 dark:text-white block">Duration</strong>
                        {doctor.slotDurationMinutes} minutes
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                      <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>
                        <strong className="font-semibold text-slate-900 dark:text-white block">Available Days</strong>
                        {doctor.availableDays}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2">
                    {doctor.isAvailable ? (
                      <Link 
                        href={`/doctors/${doctor.id}/book`}
                        className={cn(buttonVariants({ size: "lg" }), "w-full font-bold shadow-md shadow-teal-500/20")}
                      >
                        Book Appointment
                      </Link>
                    ) : (
                      <Button size="lg" disabled className="w-full font-bold">
                        Currently Unavailable
                      </Button>
                    )}
                    <p className="text-xs text-center text-slate-500 dark:text-slate-400 mt-3">
                      Free cancellation up to 24 hours before
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
