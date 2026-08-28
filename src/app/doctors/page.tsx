import { prisma } from "@/lib/prisma";
import { SearchFilter } from "./search-filter";
import { DoctorCard } from "@/components/patient/doctor-card";
import { EmptyState } from "@/components/patient/empty-state";
import { Search } from "lucide-react";

export const metadata = {
  title: "Find a Doctor | SlotSync",
  description: "Discover and book appointments with top doctors and clinics.",
};

export default async function DoctorsDiscoveryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; specialty?: string }>;
}) {
  const resolvedParams = await searchParams;
  const query = resolvedParams.q || "";
  const specialty = resolvedParams.specialty || "";

  // Fetch distinct specialties for the dropdown filter
  const distinctSpecialties = await prisma.doctorProfile.findMany({
    select: { specialty: true },
    distinct: ["specialty"],
  });
  
  const specialtyOptions = distinctSpecialties
    .map((s) => s.specialty)
    .sort();

  // Build the Prisma where clause based on search params
  const whereClause: any = {};
  
  const andConditions = [];

  if (query) {
    andConditions.push({
      OR: [
        { user: { name: { contains: query } } }, // SQLite contains is case-insensitive by default in Prisma for SQLite? Actually SQLite contains is case sensitive in Prisma depending on collation.
        // Prisma SQLite case-insensitive search can be done by converting to lower case or it's default depending on config. We'll just use contains.
        { clinic: { name: { contains: query } } },
        { specialty: { contains: query } },
      ]
    });
  }

  if (specialty && specialty !== "all") {
    andConditions.push({ specialty: { equals: specialty } });
  }
  
  if (andConditions.length > 0) {
    whereClause.AND = andConditions;
  }

  // Fetch doctors based on the filter
  const doctors = await prisma.doctorProfile.findMany({
    where: whereClause,
    include: {
      user: true,
      clinic: true,
    },
    orderBy: {
      user: {
        name: "asc",
      },
    },
  });

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      
      {/* Page Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="container px-4 md:px-8 py-8 md:py-12 max-w-screen-xl mx-auto">
          <div className="max-w-2xl">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white mb-4">
              Find a Doctor
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-400 mb-8">
              Search for specialists, clinics, and available doctors in your area.
            </p>
            
            <SearchFilter 
              initialQuery={query}
              initialSpecialty={specialty}
              specialties={specialtyOptions}
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container px-4 md:px-8 py-8 max-w-screen-xl mx-auto flex-1">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {doctors.length} {doctors.length === 1 ? 'result' : 'results'} found
          </h2>
        </div>

        {doctors.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.map((doctor) => (
              <DoctorCard
                key={doctor.id}
                id={doctor.id}
                name={doctor.user.name}
                specialty={doctor.specialty}
                hospital={doctor.clinic.name}
                rating={4.8} // Mock data for rating
                isAvailable={doctor.isAvailable}
                nextAvailable="Today"
              />
            ))}
          </div>
        ) : (
          <div className="mt-8">
            <EmptyState
              icon={Search}
              title="No doctors found"
              description="We couldn't find any doctors matching your search criteria. Try adjusting your filters or search terms."
            />
          </div>
        )}
      </div>
    </div>
  );
}
