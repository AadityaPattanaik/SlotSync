import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type AppointmentStatus = "UPCOMING" | "CONFIRMED" | "COMPLETED" | "CANCELLED" | "PENDING" | "ACTION_REQUIRED";

interface StatusBadgeProps {
  status: AppointmentStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const statusConfig: Record<AppointmentStatus, { label: string; className: string }> = {
    UPCOMING: {
      label: "Upcoming",
      className: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200 dark:border-blue-800/50 hover:bg-blue-100 dark:hover:bg-blue-900/40",
    },
    CONFIRMED: {
      label: "Confirmed",
      className: "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300 border-teal-200 dark:border-teal-800/50 hover:bg-teal-100 dark:hover:bg-teal-900/40",
    },
    COMPLETED: {
      label: "Completed",
      className: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-800/80",
    },
    CANCELLED: {
      label: "Cancelled",
      className: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300 border-red-200 dark:border-red-800/50 hover:bg-red-100 dark:hover:bg-red-900/40",
    },
    PENDING: {
      label: "Pending",
      className: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300 border-orange-200 dark:border-orange-800/50 hover:bg-orange-100 dark:hover:bg-orange-900/40",
    },
    ACTION_REQUIRED: {
      label: "Action Required",
      className: "bg-red-600 text-white dark:bg-red-700 border-red-600 shadow-md shadow-red-500/30 animate-pulse hover:bg-red-700 dark:hover:bg-red-800",
    },
  };

  const config = statusConfig[status];

  return (
    <Badge 
      variant="outline" 
      className={cn("font-medium shadow-sm transition-colors", config.className, className)}
    >
      {config.label}
    </Badge>
  );
}
