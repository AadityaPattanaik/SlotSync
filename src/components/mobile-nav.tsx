"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";

interface MobileNavProps {
  session: {
    isLoggedIn: boolean;
    role?: string;
    name?: string;
  };
  logoutAction: () => void;
}

export function MobileNav({ session, logoutAction }: MobileNavProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Close menu on route change
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setIsOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="md:hidden flex items-center">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle menu"
        className="text-slate-600 dark:text-slate-300 hover:text-teal-600 dark:hover:text-teal-400"
      >
        {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </Button>

      {isOpen && (
        <div className="fixed inset-0 top-16 z-40 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800/40 p-6 flex flex-col gap-6 overflow-y-auto">
          <nav className="flex flex-col gap-4 text-lg font-medium">
            {!session.isLoggedIn && (
              <>
                <Link 
                  href="/doctors" 
                  onClick={() => setIsOpen(false)}
                  className="text-slate-700 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400 transition-colors"
                >
                  Find Doctors & Clinics
                </Link>
                <Link 
                  href="/doctors" 
                  onClick={() => setIsOpen(false)}
                  className="text-slate-700 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400 transition-colors"
                >
                  Book Appointment
                </Link>
              </>
            )}

            {session.isLoggedIn && session.role === "PATIENT" && (
              <>
                <Link href="/dashboard" onClick={() => setIsOpen(false)} className="text-slate-700 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400 transition-colors">Dashboard</Link>
                <Link href="/doctors" onClick={() => setIsOpen(false)} className="text-slate-700 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400 transition-colors">Book Appointment</Link>
                <Link href="/history" onClick={() => setIsOpen(false)} className="text-slate-700 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400 transition-colors">Medical History</Link>
                <Link href="/appointments" onClick={() => setIsOpen(false)} className="text-slate-700 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400 transition-colors">Upcoming Appointments</Link>
                <Link href="/profile" onClick={() => setIsOpen(false)} className="text-slate-700 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400 transition-colors">Profile</Link>
              </>
            )}

            {session.isLoggedIn && session.role === "DOCTOR" && (
              <>
                <Link href="/provider/dashboard" onClick={() => setIsOpen(false)} className="text-slate-700 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400 transition-colors">Dashboard</Link>
                <Link href="/schedule" onClick={() => setIsOpen(false)} className="text-slate-700 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400 transition-colors">Schedule Management</Link>
                <Link href="/patients" onClick={() => setIsOpen(false)} className="text-slate-700 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400 transition-colors">Patient Database</Link>
                <Link href="/settings" onClick={() => setIsOpen(false)} className="text-slate-700 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400 transition-colors">Settings</Link>
              </>
            )}

            {session.isLoggedIn && session.role === "RECEPTIONIST" && (
              <>
                <Link href="/schedule" onClick={() => setIsOpen(false)} className="text-slate-700 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400 transition-colors">Schedule Management</Link>
                <Link href="/patients" onClick={() => setIsOpen(false)} className="text-slate-700 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400 transition-colors">Patient Database</Link>
                <Link href="/settings" onClick={() => setIsOpen(false)} className="text-slate-700 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400 transition-colors">Settings</Link>
              </>
            )}
          </nav>

          <div className="mt-auto border-t border-slate-200 dark:border-slate-800/40 pt-6">
            {!session.isLoggedIn ? (
              <div className="flex flex-col gap-4">
                <Link 
                  href="/login" 
                  onClick={() => setIsOpen(false)}
                  className={buttonVariants({ variant: "outline", className: "w-full rounded-full border-slate-300 dark:border-slate-700 font-semibold" })}
                >
                  Sign In
                </Link>
                <Link 
                  href="/register" 
                  onClick={() => setIsOpen(false)}
                  className={buttonVariants({ className: "w-full rounded-full bg-teal-600 hover:bg-teal-700 text-white dark:bg-teal-500 dark:hover:bg-teal-400 font-semibold border-0" })}
                >
                  Sign Up
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium px-2">
                  Signed in as <span className="text-slate-900 dark:text-white">{session.name}</span>
                </p>
                <form action={logoutAction} className="w-full">
                  <Button type="submit" variant="outline" className="w-full rounded-full border-slate-300 dark:border-slate-700 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/30 font-semibold">
                    Logout
                  </Button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
