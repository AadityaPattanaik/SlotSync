"use client";

import { useState, useTransition } from "react";
import { Label } from "@/components/ui/label";
import { toggleProviderAvailability } from "@/server/provider-actions";
import { toast } from "sonner";
import { ShieldAlert, ShieldCheck } from "lucide-react";

export function AvailabilityToggle({ initialIsAvailable }: { initialIsAvailable: boolean }) {
  const [isPending, startTransition] = useTransition();
  const [isAvailable, setIsAvailable] = useState(initialIsAvailable);

  const handleToggle = (checked: boolean) => {
    setIsAvailable(checked);
    startTransition(async () => {
      try {
        await toggleProviderAvailability(checked);
        toast.success(`You are now marked as ${checked ? 'AVAILABLE' : 'UNAVAILABLE'}`);
      } catch (error) {
        toast.error("Failed to update availability");
        setIsAvailable(!checked); // revert
      }
    });
  };

  return (
    <div className={`flex items-center gap-4 px-4 py-3 rounded-lg border transition-colors ${isAvailable ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-900/50 dark:bg-emerald-950/20' : 'border-red-200 bg-red-50 dark:border-red-900/50 dark:bg-red-950/20'}`}>
      <div className={`p-2 rounded-full ${isAvailable ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-400' : 'bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-400'}`}>
        {isAvailable ? <ShieldCheck className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
      </div>
      <div className="flex-1">
        <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
          {isAvailable ? 'Taking Appointments' : 'Currently Unavailable'}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          {isAvailable ? 'Your schedule is visible to patients.' : 'Emergency mode. Slots are hidden from patients.'}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <label className="relative inline-flex items-center cursor-pointer">
          <input 
            type="checkbox" 
            className="sr-only peer"
            checked={isAvailable}
            onChange={(e) => handleToggle(e.target.checked)}
            disabled={isPending}
          />
          <div className="w-11 h-6 bg-red-500 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-emerald-300 dark:peer-focus:ring-emerald-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-emerald-500"></div>
          <span className="sr-only">Toggle Availability</span>
        </label>
      </div>
    </div>
  );
}
