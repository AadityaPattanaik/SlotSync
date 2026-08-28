import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import Link from "next/link";
import { Star, MapPin, Stethoscope, Clock, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface DoctorCardProps {
  id: string;
  name: string;
  specialty: string;
  hospital: string;
  rating?: number;
  reviews?: number;
  isAvailable?: boolean;
  nextAvailable?: string;
  className?: string;
}

export function DoctorCard({
  id,
  name,
  specialty,
  hospital,
  rating,
  reviews,
  isAvailable = true,
  nextAvailable,
  className,
}: DoctorCardProps) {
  return (
    <Card className={cn(
      "overflow-hidden transition-all duration-300 border-slate-200/60 dark:border-slate-800/60 hover:shadow-lg hover:-translate-y-1 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md group",
      className
    )}>
      <CardHeader className="p-5 pb-3 flex flex-row items-start gap-4 space-y-0">
        <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-100 to-blue-100 dark:from-teal-900/40 dark:to-blue-900/40 text-teal-700 dark:text-teal-300 shadow-inner shrink-0">
          <Stethoscope className="h-8 w-8 opacity-70" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white truncate">
              {name}
            </h3>
            {rating && (
              <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 px-1.5 py-0.5 rounded text-xs font-semibold shrink-0">
                <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                <span>{rating.toFixed(1)}</span>
              </div>
            )}
          </div>
          <p className="text-teal-600 dark:text-teal-400 font-medium text-sm truncate mt-0.5">
            {specialty}
          </p>
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-xs mt-2">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{hospital}</span>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-5 pt-3 pb-4">
        <div className={cn(
          "flex items-center gap-2 text-sm font-medium p-2.5 rounded-lg border",
          isAvailable 
            ? "bg-emerald-50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-800/30 text-emerald-700 dark:text-emerald-400" 
            : "bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-700/50 text-slate-600 dark:text-slate-400"
        )}>
          {isAvailable ? (
            <>
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Available {nextAvailable ? `• ${nextAvailable}` : "Today"}</span>
            </>
          ) : (
            <>
              <Clock className="h-4 w-4 shrink-0" />
              <span>Next available {nextAvailable || "Soon"}</span>
            </>
          )}
        </div>
      </CardContent>

      <CardFooter className="p-5 pt-0">
        <Link 
          href={`/doctors/${id}`}
          className={cn(buttonVariants(), "w-full transition-all group-hover:shadow-teal-500/40 font-bold")}
        >
          Book Appointment
        </Link>
      </CardFooter>
    </Card>
  );
}
