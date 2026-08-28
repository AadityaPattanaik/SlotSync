import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Search, Stethoscope, Clipboard, Globe } from "lucide-react";
import { getSession } from "@/lib/session";

export default async function Home() {
  const session = await getSession();

  return (
    <div className="flex flex-col items-center min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 relative overflow-hidden font-sans transition-colors duration-300">

      {/* Dynamic Background */}
      <div className="absolute inset-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[50%] h-[50%] rounded-full bg-teal-100/60 dark:bg-teal-900/20 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[50%] h-[50%] rounded-full bg-blue-100/60 dark:bg-blue-900/20 blur-[120px]" />
      </div>

      {/* Floating Medical Elements */}
      <div className="hidden lg:flex items-center justify-center absolute top-[20%] left-[12%] w-16 h-16 backdrop-blur-md bg-white/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/50 rounded-2xl shadow-xl shadow-slate-200/50 dark:shadow-none -rotate-6 transition-transform hover:scale-105">
        <Stethoscope className="w-8 h-8 text-teal-600 dark:text-teal-400" strokeWidth={1.5} />
      </div>
      <div className="hidden lg:flex items-center justify-center absolute top-[25%] right-[12%] w-20 h-20 backdrop-blur-md bg-white/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/50 rounded-2xl shadow-xl shadow-slate-200/50 dark:shadow-none rotate-6 transition-transform hover:scale-105">
        <Clipboard className="w-10 h-10 text-blue-600 dark:text-blue-400" strokeWidth={1.5} />
      </div>
      <div className="hidden lg:flex items-center justify-center absolute bottom-[20%] left-[18%] w-14 h-14 backdrop-blur-md bg-white/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/50 rounded-2xl shadow-xl shadow-slate-200/50 dark:shadow-none rotate-12 transition-transform hover:scale-105">
        <Globe className="w-7 h-7 text-cyan-600 dark:text-cyan-400" strokeWidth={1.5} />
      </div>

      {/* Main Hero Content */}
      <section className="w-full flex-1 flex flex-col items-center justify-center pt-24 pb-20 px-6 relative z-10">
        <div className="flex flex-col items-center text-center w-full max-w-4xl mx-auto space-y-8">

          <div className="space-y-6 w-full">
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1] sm:leading-[1.15] text-balance">
              Healthcare at your <br className="hidden sm:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-blue-600 dark:from-teal-400 dark:to-blue-500">
                fingertips
              </span>
            </h1>
            <p className="mx-auto max-w-2xl text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
              Find the right healthcare provider, book appointments instantly, and manage your health journey in one secure platform.
            </p>
          </div>

          {/* Search Bar Block */}
          <div className="w-full max-w-2xl mt-8">
            <div className="relative group w-full">
              <div className="absolute inset-0 bg-gradient-to-r from-teal-500/20 to-blue-500/20 rounded-full blur-md opacity-0 focus-within:opacity-100 transition-opacity duration-500" />
              <div className="relative flex items-center w-full h-14 sm:h-16 rounded-full bg-white dark:bg-slate-900/60 border border-slate-300 dark:border-slate-700/80 px-5 shadow-sm hover:border-teal-500/30 focus-within:border-teal-500/50 focus-within:ring-4 focus-within:ring-teal-500/10 transition-all">
                <Search className="w-5 h-5 text-slate-400 mr-3 flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Search doctors, specialties, or clinics..."
                  className="flex-1 bg-transparent border-none text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none text-base sm:text-lg h-full w-full min-w-0"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full pt-4">
            <Link
              href="/doctors"
              className={buttonVariants({
                size: "lg",
                className: "w-full sm:w-auto font-bold"
              })}
            >
              Find a Doctor
            </Link>
            <Link
              href="/login"
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className: "w-full sm:w-auto font-bold"
              })}
            >
              Sign In
            </Link>
          </div>

        </div>
      </section>
    </div>
  );
}
