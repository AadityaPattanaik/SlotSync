"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Clock, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { generateSlotsAction, deleteSlotAction } from "@/server/provider-actions";
import { StatusBadge } from "@/components/patient/status-badge";
import { cn } from "@/lib/utils";

interface Slot {
  id: string;
  startTime: Date;
  status: string;
  booking?: any;
}

interface ScheduleClientProps {
  initialSlots: Slot[];
}

export function ScheduleClient({ initialSlots }: ScheduleClientProps) {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [isGenerating, setIsGenerating] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const handleGenerate = async () => {
    if (!date) return;
    setIsGenerating(true);
    setMessage(null);
    try {
      const res = await generateSlotsAction(date.toISOString());
      setMessage({ text: res.message || "Slots generated successfully.", type: "success" });
    } catch (error: any) {
      setMessage({ text: error.message || "Failed to generate slots.", type: "error" });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setMessage(null);
    try {
      const res = await deleteSlotAction(id);
      if (res.success) {
        setMessage({ text: "Slot deleted successfully.", type: "success" });
      }
    } catch (error: any) {
      setMessage({ text: error.message || "Failed to delete slot.", type: "error" });
    } finally {
      setDeletingId(null);
    }
  };

  // Filter slots to only show those on the selected date
  const selectedDateStr = date ? format(date, "yyyy-MM-dd") : null;
  const filteredSlots = initialSlots.filter(s => format(new Date(s.startTime), "yyyy-MM-dd") === selectedDateStr);

  return (
    <div className="space-y-6">
      {/* Controls */}
      <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
        <CardContent className="p-6 flex flex-col sm:flex-row items-end gap-4">
          <div className="flex flex-col gap-2 w-full sm:w-auto">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Select Date to Manage
            </label>
            <Popover>
              <PopoverTrigger>
                <Button
                  variant={"outline"}
                  className={cn(
                    "w-[240px] justify-start text-left font-normal border-slate-300 dark:border-slate-700",
                    !date && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, "PPP") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  disabled={(d) => {
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    return d < today;
                  }}
                />
              </PopoverContent>
            </Popover>
          </div>

          <Button 
            onClick={handleGenerate} 
            disabled={!date || isGenerating}
            className="w-full sm:w-auto bg-teal-600 hover:bg-teal-700 text-white font-semibold shadow-md shadow-teal-500/20"
          >
            {isGenerating ? "Generating..." : "Generate Standard Slots"}
          </Button>
        </CardContent>
      </Card>

      {message && (
        <div className={cn(
          "p-4 rounded-lg text-sm font-medium border",
          message.type === "success" 
            ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-900" 
            : "bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-900"
        )}>
          {message.text}
        </div>
      )}

      {/* Slots List */}
      <div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
          Slots on {date ? format(date, "MMM d, yyyy") : "Selected Date"}
        </h3>
        
        {filteredSlots.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSlots.map(slot => (
              <Card key={slot.id} className="border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                <CardHeader className="p-4 pb-2">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                      {format(new Date(slot.startTime), "h:mm a")}
                    </span>
                    {slot.status === "BOOKED" && slot.booking ? (
                      <StatusBadge status={slot.booking.status === "CONFIRMED" ? "CONFIRMED" : "COMPLETED"} className="scale-90" />
                    ) : slot.status === "AVAILABLE" ? (
                      <div className="inline-flex h-5 items-center justify-center rounded-full border border-emerald-200 bg-emerald-100 px-2 text-[10px] font-medium text-emerald-700">Available</div>
                    ) : (
                      <div className="inline-flex h-5 items-center justify-center rounded-full border border-slate-200 bg-slate-100 px-2 text-[10px] font-medium text-slate-700">{slot.status}</div>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="p-4 pt-2 flex items-center justify-between">
                  <span className="text-sm text-slate-500 dark:text-slate-400">
                    {slot.booking ? "Booked" : "Unused"}
                  </span>
                  
                  {!slot.booking && slot.status === "AVAILABLE" && (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 px-2 h-8"
                      onClick={() => handleDelete(slot.id)}
                      disabled={deletingId === slot.id}
                    >
                      {deletingId === slot.id ? "..." : <Trash2 className="h-4 w-4" />}
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-900/50">
            No slots scheduled for this date.
          </div>
        )}
      </div>
    </div>
  );
}
