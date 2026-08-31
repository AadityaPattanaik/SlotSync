import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, MapPin, User, ChevronRight } from "lucide-react";
import { StatusBadge, AppointmentStatus } from "./status-badge";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface AppointmentCardProps {
  id: string;
  doctorName: string;
  specialty: string;
  hospital: string;
  date: string;
  time: string;
  status: AppointmentStatus;
  doctorId?: string;
  className?: string;
  compact?: boolean;
}

export function AppointmentCard({
  id,
  doctorName,
  specialty,
  hospital,
  date,
  time,
  status,
  doctorId,
  className,
  compact = false,
}: AppointmentCardProps) {
  return (
    <Card className={cn(
      "overflow-hidden transition-all duration-200 border-slate-200/60 dark:border-slate-800/60 hover:shadow-md bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm",
      className
    )}>
      <CardHeader className={cn("flex flex-row items-start justify-between space-y-0", compact ? "p-4 pb-2" : "p-5 pb-3")}>
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-slate-900 dark:text-white line-clamp-1">{doctorName}</h3>
            <StatusBadge status={status} className="ml-2 scale-90 origin-left" />
          </div>
          <p className="text-sm text-teal-600 dark:text-teal-400 font-medium">{specialty}</p>
        </div>
      </CardHeader>
      
      <CardContent className={cn("grid gap-3", compact ? "p-4 pt-2" : "p-5 pt-2")}>
        <div className="flex flex-col gap-2.5 text-sm text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-slate-400 dark:text-slate-500 shrink-0" />
            <span>{date}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-slate-400 dark:text-slate-500 shrink-0" />
            <span>{time}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-slate-400 dark:text-slate-500 shrink-0" />
            <span className="line-clamp-1">{hospital}</span>
          </div>
        </div>
      </CardContent>

      <CardFooter className={cn(
        "bg-slate-50/50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800/50",
        compact ? "p-3" : "p-4"
      )}>
        <div className="flex w-full items-center justify-between">
          <div className="flex gap-2 w-full">
            <Link href={`/appointments/${id}`} className="w-full">
              <Button
                variant={status === "UPCOMING" ? "default" : status === "ACTION_REQUIRED" ? "destructive" : "ghost"}
                size="sm"
                className={cn(
                  "w-full h-8 text-xs font-medium",
                  status === "UPCOMING"
                    ? "bg-teal-600 hover:bg-teal-700 text-white"
                    : status === "ACTION_REQUIRED"
                    ? "bg-red-600 hover:bg-red-700 text-white"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-700"
                )}
              >
                {status === "UPCOMING" ? "Details" : status === "ACTION_REQUIRED" ? "Take Action" : <>View Details <ChevronRight className="ml-1 h-3 w-3" /></>}
              </Button>
            </Link>
            {doctorId && status !== "UPCOMING" && status !== "ACTION_REQUIRED" && (
              <Link href={`/doctors/${doctorId}/book`} className="w-full">
                <Button variant="outline" size="sm" className="w-full h-8 text-xs font-medium text-teal-700 dark:text-teal-400 border-teal-200 dark:border-teal-900 hover:bg-teal-50 dark:hover:bg-teal-900/20">
                  Book Again
                </Button>
              </Link>
            )}
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}
