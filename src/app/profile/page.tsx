import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import PreferencesClient from "./preferences-client";
import { User as UserIcon } from "lucide-react";

export default async function ProfilePage() {
  const session = await getSession();

  if (!session.isLoggedIn || session.role !== "PATIENT") {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
  });

  if (!user) {
    redirect("/login");
  }

  // Fetch preferences
  const preferences = await prisma.patientPreference.findMany({
    where: { patientId: session.userId },
    orderBy: { createdAt: "asc" },
  });

  // Fetch metadata for choices
  const doctorsData = await prisma.doctorProfile.findMany({
    include: { user: true },
  });
  const doctors = doctorsData.map((d) => ({ 
    id: d.id, 
    name: d.user.name.startsWith("Dr.") ? d.user.name : `Dr. ${d.user.name}` 
  }));

  const clinicsData = await prisma.clinic.findMany();
  const clinics = clinicsData.map((c) => ({ id: c.id, name: c.name }));

  const specialties = Array.from(new Set(doctorsData.map((d) => d.specialty)));

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="container px-4 md:px-8 py-8 md:py-10 max-w-screen-2xl mx-auto">
          <div className="flex items-center gap-3">
            <UserIcon className="w-8 h-8 text-teal-600 dark:text-teal-400" />
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              My Profile
            </h1>
          </div>
          <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">
            Manage your personal information and preferences.
          </p>
        </div>
      </div>

      <div className="container px-4 md:px-8 py-8 max-w-screen-2xl mx-auto flex-1 max-w-4xl">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm mb-8">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Personal Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Name</p>
              <p className="mt-1 text-lg font-medium text-slate-900 dark:text-white">{user.name}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Email</p>
              <p className="mt-1 text-lg font-medium text-slate-900 dark:text-white">{user.email || "Not provided"}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Phone</p>
              <p className="mt-1 text-lg font-medium text-slate-900 dark:text-white">{user.phone || "Not provided"}</p>
            </div>
          </div>
        </div>

        <PreferencesClient 
          preferences={preferences} 
          doctors={doctors} 
          clinics={clinics} 
          specialties={specialties} 
        />
      </div>
    </div>
  );
}
