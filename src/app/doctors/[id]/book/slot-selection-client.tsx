"use client";

import { useState } from "react";

import { Clock, Calendar as CalendarIcon, AlertCircle } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { joinWaitlistAction } from "@/server/waitlist-actions";

type SlotStatus = 'AVAILABLE' | 'BOOKED' | 'CANCELLED' | 'PENDING_TRANSFER';

export interface SerializedSlot {
  id: string;
  startTime: string; // ISO string
  endTime: string; // ISO string
  status: SlotStatus;
}

export interface GroupedSlots {
  [dateString: string]: SerializedSlot[];
}

interface SlotSelectionClientProps {
  doctorId: string;
  groupedSlots: GroupedSlots;
  availableDates: string[];
}

export function SlotSelectionClient({ 
  doctorId,
  groupedSlots, 
  availableDates 
}: SlotSelectionClientProps) {
  const [selectedDateStr, setSelectedDateStr] = useState<string | null>(
    availableDates.length > 0 ? availableDates[0] : null
  );
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [isWaitlisting, setIsWaitlisting] = useState(false);
  const [waitlistMessage, setWaitlistMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

  if (availableDates.length === 0) {
    return (
      <Card className="border-slate-200 dark:border-slate-800">
        <CardContent className="p-12 text-center flex flex-col items-center">
          <div className="h-16 w-16 bg-slate-100 dark:bg-slate-900 rounded-full flex items-center justify-center mb-4">
            <AlertCircle className="h-8 w-8 text-slate-400" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No Availability</h3>
          <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            This doctor currently has no available appointments scheduled. Please check back later or choose another doctor.
          </p>
          <Link href={`/doctors/${doctorId}`} className={cn(buttonVariants({ variant: "outline" }), "mt-6")}>
            Return to Profile
          </Link>
        </CardContent>
      </Card>
    );
  }

  const handleDateSelect = (dateStr: string) => {
    setSelectedDateStr(dateStr);
    setSelectedSlotId(null); // Reset slot selection when changing date
  };

  const slotsForSelectedDate = selectedDateStr ? groupedSlots[selectedDateStr] : [];

  return (
    <div className="space-y-8 pb-24 md:pb-8">
      {/* Date Selection */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <CalendarIcon className="h-5 w-5 text-teal-600 dark:text-teal-400" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Select Date</h2>
        </div>
        
        <div className="flex overflow-x-auto pb-4 -mx-4 px-4 md:mx-0 md:px-0 gap-3 hide-scrollbar">
          {availableDates.map((dateStr) => {
            const date = new Date(dateStr);
            const isSelected = selectedDateStr === dateStr;
            return (
              <button
                key={dateStr}
                onClick={() => handleDateSelect(dateStr)}
                className={cn(
                  "flex flex-col items-center justify-center min-w-[4.5rem] py-3 px-4 rounded-2xl border transition-all duration-200 snap-center shrink-0",
                  isSelected 
                    ? "bg-teal-600 border-teal-600 text-white shadow-md shadow-teal-500/20" 
                    : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-teal-300 dark:hover:border-teal-700 hover:bg-teal-50 dark:hover:bg-teal-950/30"
                )}
              >
                <span className={cn(
                  "text-xs font-medium uppercase tracking-wider mb-1 opacity-80",
                )}>
                  {date.toLocaleDateString("en-US", { weekday: "short" })}
                </span>
                <span className="text-xl font-bold">
                  {date.getDate()}
                </span>
                <span className={cn(
                  "text-[10px] uppercase font-semibold tracking-wider mt-1 opacity-80",
                )}>
                  {date.toLocaleDateString("en-US", { month: "short" })}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Time Slot Selection */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Clock className="h-5 w-5 text-teal-600 dark:text-teal-400" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Select Time</h2>
        </div>

        {slotsForSelectedDate.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-800">
            <p className="text-slate-500 dark:text-slate-400 mb-4">No slots found for this date.</p>
            {selectedDateStr && (
              <Button
                variant="outline"
                onClick={async () => {
                  try {
                    setIsWaitlisting(true);
                    setWaitlistMessage(null);
                    const res = await joinWaitlistAction(doctorId, selectedDateStr);
                    if (res?.error) {
                      setWaitlistMessage({ type: 'error', text: res.error });
                    } else {
                      setWaitlistMessage({ type: 'success', text: 'You have been added to the waitlist for this date!' });
                    }
                  } catch (e) {
                    setWaitlistMessage({ type: 'error', text: 'An unexpected error occurred.' });
                  } finally {
                    setIsWaitlisting(false);
                  }
                }}
                disabled={isWaitlisting}
              >
                {isWaitlisting ? "Joining..." : "Join Waitlist for this Date"}
              </Button>
            )}
            {waitlistMessage && (
              <p className={cn("mt-4 text-sm font-medium", waitlistMessage.type === 'success' ? "text-teal-600 dark:text-teal-400" : "text-red-600 dark:text-red-400")}>
                {waitlistMessage.text}
              </p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
            {slotsForSelectedDate.map((slot) => {
              const isAvailable = slot.status === 'AVAILABLE';
              const isSelected = selectedSlotId === slot.id;
              const startTime = new Date(slot.startTime);

              return (
                <button
                  key={slot.id}
                  disabled={!isAvailable}
                  onClick={() => isAvailable && setSelectedSlotId(slot.id)}
                  className={cn(
                    "py-3 px-2 rounded-xl border text-sm font-semibold transition-all duration-200",
                    isAvailable && !isSelected && "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-teal-300 dark:hover:border-teal-700 hover:text-teal-600 dark:hover:text-teal-400",
                    isSelected && "bg-teal-600 border-teal-600 text-white shadow-md shadow-teal-500/20",
                    !isAvailable && "bg-slate-50 dark:bg-slate-800/30 border-slate-100 dark:border-slate-800/50 text-slate-400 dark:text-slate-600 cursor-not-allowed line-through decoration-slate-300 dark:decoration-slate-700"
                  )}
                >
                  {startTime.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Sticky Bottom CTA */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 md:static md:p-0 md:bg-transparent md:border-t-0 md:mt-10 z-10">
        <div className="container max-w-screen-md mx-auto">
          <Link 
            href={selectedSlotId ? `/doctors/${doctorId}/book/confirm?slotId=${selectedSlotId}` : "#"}
            className={cn(
              buttonVariants({ size: "lg" }), 
              "w-full md:w-auto md:min-w-[200px] font-bold shadow-md",
              selectedSlotId 
                ? "bg-teal-600 hover:bg-teal-700 text-white shadow-teal-500/20" 
                : "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-800 pointer-events-none shadow-none border border-slate-200 dark:border-slate-700"
            )}
            onClick={(e) => {
              if (!selectedSlotId) e.preventDefault();
            }}
          >
            Continue
          </Link>
        </div>
      </div>
    </div>
  );
}
