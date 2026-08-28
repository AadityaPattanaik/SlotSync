import { format } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Clock, User as UserIcon, AlertTriangle } from "lucide-react";
import { StatusBadge } from "@/components/patient/status-badge";
import type { AppointmentSlot, Booking, User } from "@prisma/client";

type SlotWithBooking = AppointmentSlot & {
  booking: (Booking & { patient: User | null }) | null;
};

interface ScheduleListProps {
  slots: SlotWithBooking[];
}

export function ScheduleList({ slots }: ScheduleListProps) {
  if (slots.length === 0) {
    return (
      <div className="p-12 text-center text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 shadow-sm">
        <Clock className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-4" />
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">No Appointments</h3>
        <p>You have no slots scheduled for this period.</p>
      </div>
    );
  }

  // Group slots by date string (e.g. "Aug 28, 2026")
  const groupedSlots = slots.reduce((acc, slot) => {
    const dateKey = format(new Date(slot.startTime), "EEEE, MMMM d, yyyy");
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(slot);
    return acc;
  }, {} as Record<string, SlotWithBooking[]>);

  return (
    <div className="space-y-8">
      {Object.entries(groupedSlots).map(([dateLabel, dailySlots]) => (
        <section key={dateLabel}>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 sticky top-16 bg-slate-50/80 dark:bg-slate-950/80 backdrop-blur py-2 z-10 border-b border-slate-200 dark:border-slate-800">
            {dateLabel}
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {dailySlots.map((slot) => {
              const isEmergency = slot.slotType === "EMERGENCY_RESERVE";
              
              return (
                <Card 
                  key={slot.id} 
                  className={`shadow-sm transition-all duration-200 hover:shadow-md ${
                    isEmergency 
                      ? 'border-orange-200 dark:border-orange-900/50 bg-orange-50/30 dark:bg-orange-950/20' 
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="p-4 flex flex-col h-full">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                          {format(new Date(slot.startTime), "h:mm a")} - {format(new Date(slot.endTime), "h:mm a")}
                        </span>
                        {isEmergency && (
                          <span className="text-[10px] font-bold text-orange-600 dark:text-orange-400 uppercase tracking-wider flex items-center gap-1 mt-1">
                            <AlertTriangle className="w-3 h-3" /> Emergency Slot
                          </span>
                        )}
                      </div>
                      
                      {/* Status Badge Logic */}
                      {slot.status === "BOOKED" && slot.booking ? (
                        <StatusBadge status={slot.booking.status === "CONFIRMED" ? "CONFIRMED" : slot.booking.status === "COMPLETED" ? "COMPLETED" : "CANCELLED"} className="scale-90 origin-top-right" />
                      ) : slot.status === "AVAILABLE" ? (
                        <div className="inline-flex h-5 items-center justify-center rounded-full border border-emerald-200 bg-emerald-100 px-2 text-[10px] font-medium text-emerald-700">Available</div>
                      ) : (
                        <div className="inline-flex h-5 items-center justify-center rounded-full border border-slate-200 bg-slate-100 px-2 text-[10px] font-medium text-slate-700">{slot.status}</div>
                      )}
                    </div>

                    <div className="mt-auto pt-3 border-t border-slate-100 dark:border-slate-800/60">
                      {slot.status === "BOOKED" && slot.booking ? (
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                            <UserIcon className="w-4 h-4 shrink-0 text-slate-400" />
                            <span className="font-medium text-sm truncate">
                              {slot.booking.patient?.name || slot.booking.guestName || "Guest Patient"}
                            </span>
                          </div>
                          {slot.booking.status === "CANCELLED" && (
                            <p className="text-xs text-red-500 mt-1">This appointment was cancelled.</p>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                          <div className="w-4 h-4 rounded-full border border-dashed border-slate-300 dark:border-slate-600 shrink-0" />
                          <span className="text-sm italic">Slot available for booking</span>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
