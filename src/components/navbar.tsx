import Link from "next/link";
import { getSession } from "@/lib/session";
import { ThemeToggle } from "./theme-toggle";
import { Button, buttonVariants } from "./ui/button";
import { logoutAction } from "@/server/auth-actions";
import { MobileNav } from "./mobile-nav";
import { NotificationBell } from "./patient/notification-bell";

export async function Navbar() {
  const session = await getSession();

  // Extract only serializable primitive data for the client component
  const sessionData = {
    isLoggedIn: session.isLoggedIn,
    role: session.role,
    name: session.name,
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 dark:border-slate-800/40 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl supports-[backdrop-filter]:bg-white/60 dark:supports-[backdrop-filter]:bg-slate-950/60 transition-colors duration-300">
      <div className="container flex h-16 max-w-screen-2xl items-center justify-between px-4 md:px-8">
        
        {/* Brand / Logo */}
        <div className="flex items-center">
          <Link href="/" className="flex items-center space-x-2 group">
            <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-gradient-to-br from-teal-500 to-blue-600 shadow-lg shadow-teal-500/20 group-hover:shadow-teal-500/40 transition-all">
              <span className="text-white font-bold text-lg leading-none">S</span>
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-900 dark:text-slate-100">
              SlotSync
            </span>
          </Link>
        </div>

        {/* Centered Navigation Links (Desktop) */}
        <nav className="hidden md:flex flex-1 items-center justify-center gap-8 text-sm font-medium">
          {!session.isLoggedIn && (
            <>
              <Link href="/doctors" className="text-slate-600 dark:text-slate-300 transition-colors hover:text-teal-600 dark:hover:text-teal-400">
                Find Doctors & Clinics
              </Link>
              <Link href="/doctors" className="text-slate-600 dark:text-slate-300 transition-colors hover:text-teal-600 dark:hover:text-teal-400">
                Book Appointment
              </Link>
            </>
          )}
          
          {session.isLoggedIn && session.role === "PATIENT" && (
            <>
              <Link href="/dashboard" className="text-slate-600 dark:text-slate-300 transition-colors hover:text-teal-600 dark:hover:text-teal-400">Dashboard</Link>
              <Link href="/doctors" className="text-slate-600 dark:text-slate-300 transition-colors hover:text-teal-600 dark:hover:text-teal-400">Book Appointment</Link>
              <Link href="/history" className="text-slate-600 dark:text-slate-300 transition-colors hover:text-teal-600 dark:hover:text-teal-400">Medical History</Link>
              <Link href="/appointments" className="text-slate-600 dark:text-slate-300 transition-colors hover:text-teal-600 dark:hover:text-teal-400">Upcoming Appointments</Link>
              <Link href="/profile" className="text-slate-600 dark:text-slate-300 transition-colors hover:text-teal-600 dark:hover:text-teal-400">Profile</Link>
            </>
          )}

          {session.isLoggedIn && session.role === "DOCTOR" && (
            <>
              <Link href="/provider/dashboard" className="text-slate-600 dark:text-slate-300 transition-colors hover:text-teal-600 dark:hover:text-teal-400">Dashboard</Link>
              <Link href="/schedule" className="text-slate-600 dark:text-slate-300 transition-colors hover:text-teal-600 dark:hover:text-teal-400">Schedule Management</Link>
              <Link href="/patients" className="text-slate-600 dark:text-slate-300 transition-colors hover:text-teal-600 dark:hover:text-teal-400">Patient Database</Link>
              <Link href="/settings" className="text-slate-600 dark:text-slate-300 transition-colors hover:text-teal-600 dark:hover:text-teal-400">Settings</Link>
            </>
          )}
          {session.isLoggedIn && session.role === "RECEPTIONIST" && (
            <>
              <Link href="/schedule" className="text-slate-600 dark:text-slate-300 transition-colors hover:text-teal-600 dark:hover:text-teal-400">Schedule Management</Link>
              <Link href="/patients" className="text-slate-600 dark:text-slate-300 transition-colors hover:text-teal-600 dark:hover:text-teal-400">Patient Database</Link>
              <Link href="/settings" className="text-slate-600 dark:text-slate-300 transition-colors hover:text-teal-600 dark:hover:text-teal-400">Settings</Link>
            </>
          )}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 md:gap-4">
          {session.isLoggedIn && session.role === "PATIENT" && <NotificationBell />}
          <ThemeToggle />
          
          {!session.isLoggedIn ? (
            <div className="hidden md:flex items-center gap-4">
              <Link href="/login" className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-teal-600 dark:hover:text-teal-400 transition-colors">
                Sign In
              </Link>
              <Link 
                href="/register" 
                className={buttonVariants({ 
                  className: "rounded-full bg-teal-600 hover:bg-teal-700 text-white dark:bg-teal-500 dark:hover:bg-teal-600 shadow-md shadow-teal-500/20 border-0 transition-all font-semibold px-6" 
                })}
              >
                Sign Up
              </Link>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-4">
              <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                Welcome, <span className="text-slate-900 dark:text-white font-semibold">{session.name}</span>
              </span>
              <form action={logoutAction}>
                <Button variant="outline" size="sm" type="submit" className="rounded-full border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                  Logout
                </Button>
              </form>
            </div>
          )}

          {/* Mobile Menu component */}
          <MobileNav session={sessionData} logoutAction={logoutAction} />
        </div>
      </div>
    </header>
  );
}
