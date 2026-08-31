import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ArrowLeft, Building2, MapPin, Phone } from "lucide-react";
import { DoctorCard } from "@/components/patient/doctor-card";
import { EmptyState } from "@/components/patient/empty-state";
import { Stethoscope } from "lucide-react";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const clinic = await prisma.clinic.findUnique({
    where: { id: resolvedParams.id },
  });

  if (!clinic) {
    return { title: "Facility Not Found | SlotSync" };
  }

  return {
    title: `${clinic.name} | SlotSync`,
    description: `View doctors and book appointments at ${clinic.name}.`,
  };
}

export default async function ClinicProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  
  // Fetch clinic and its doctors
  const clinic = await prisma.clinic.findUnique({
    where: { id: resolvedParams.id },
    include: {
      doctors: {
        include: {
          user: true,
          clinic: true,
        },
        orderBy: {
          user: {
            name: "asc",
          },
        },
      },
    },
  });

  if (!clinic) {
    notFound();
  }

  const displayType = clinic.type.replace("_", " ");

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      
      {/* Facility Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="container px-4 md:px-8 py-8 md:py-12 max-w-screen-xl mx-auto">
          <Link 
            href="/clinics" 
            className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 transition-colors mb-6"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Facilities
          </Link>

          <div className="flex flex-col md:flex-row md:items-start gap-6 md:gap-8">
            <div className="flex items-center justify-center w-24 h-24 md:w-28 md:h-28 rounded-3xl bg-gradient-to-br from-indigo-100 to-blue-100 dark:from-indigo-900/40 dark:to-blue-900/40 text-indigo-700 dark:text-indigo-300 shadow-inner shrink-0">
              <Building2 className="h-12 w-12 md:h-14 md:w-14 opacity-70" />
            </div>
            
            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white mb-2">
                {clinic.name}
              </h1>
              <p className="text-lg text-indigo-600 dark:text-indigo-400 font-medium capitalize mb-4">
                {displayType.toLowerCase()}
              </p>
              
              <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full">
                  <MapPin className="h-4 w-4 text-slate-500" />
                  <span>{clinic.address}, {clinic.city}</span>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full">
                  <Phone className="h-4 w-4 text-slate-500" />
                  <span>{clinic.phone}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content - Doctors List */}
      <div className="container px-4 md:px-8 py-8 max-w-screen-xl mx-auto flex-1">
        <div className="mb-6 border-b border-slate-200 dark:border-slate-800 pb-4">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Doctors at this facility
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            {clinic.doctors.length} {clinic.doctors.length === 1 ? 'doctor' : 'doctors'} available
          </p>
        </div>

        {clinic.doctors.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {clinic.doctors.map((doctor) => (
              <DoctorCard
                key={doctor.id}
                id={doctor.id}
                name={doctor.user.name}
                specialty={doctor.specialty}
                hospital={clinic.name}
                rating={4.8} // Mock data for rating
                isAvailable={doctor.isAvailable}
                nextAvailable="Today"
              />
            ))}
          </div>
        ) : (
          <div className="mt-8">
            <EmptyState
              icon={Stethoscope}
              title="No doctors found"
              description="There are currently no doctors listed for this facility."
            />
          </div>
        )}
      </div>
    </div>
  );
}
