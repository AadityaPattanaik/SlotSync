import { prisma } from "@/lib/prisma";
import { EmptyState } from "@/components/patient/empty-state";
import { Building2 } from "lucide-react";
import { ClinicCard } from "@/components/patient/clinic-card";

export const metadata = {
  title: "Hospitals & Clinics | SlotSync",
  description: "Discover hospitals and local clinics to find your preferred doctors.",
};

export default async function ClinicsDiscoveryPage() {
  // Fetch all clinics
  const clinics = await prisma.clinic.findMany({
    orderBy: {
      name: "asc",
    },
  });

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      
      {/* Page Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="container px-4 md:px-8 py-8 md:py-12 max-w-screen-xl mx-auto">
          <div className="max-w-2xl">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white mb-4">
              Hospitals & Clinics
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-400 mb-2">
              Browse trusted medical facilities to find the right care for you.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container px-4 md:px-8 py-8 max-w-screen-xl mx-auto flex-1">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {clinics.length} {clinics.length === 1 ? 'facility' : 'facilities'} found
          </h2>
        </div>

        {clinics.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {clinics.map((clinic) => (
              <ClinicCard
                key={clinic.id}
                id={clinic.id}
                name={clinic.name}
                type={clinic.type}
                address={clinic.address}
                city={clinic.city}
                phone={clinic.phone}
              />
            ))}
          </div>
        ) : (
          <div className="mt-8">
            <EmptyState
              icon={Building2}
              title="No facilities found"
              description="We couldn't find any hospitals or clinics listed at this moment."
            />
          </div>
        )}
      </div>
    </div>
  );
}
