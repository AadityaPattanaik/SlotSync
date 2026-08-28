"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cancelAppointmentAction } from "@/server/booking-actions";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export function CancelButton({ bookingId }: { bookingId: string }) {
  const [isCancelling, setIsCancelling] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const router = useRouter();

  const handleCancel = async () => {
    setIsCancelling(true);
    const result = await cancelAppointmentAction(bookingId);
    
    if (result.error) {
      alert(result.error);
      setIsCancelling(false);
      setShowConfirm(false);
    } else {
      router.refresh();
      // Optionally could show a success toast here
    }
  };

  if (showConfirm) {
    return (
      <div className="flex flex-col gap-3 p-4 border border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-900 rounded-md mt-6">
        <p className="text-sm text-red-800 dark:text-red-200 font-medium">
          Are you sure you want to cancel this appointment? This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <Button 
            variant="destructive" 
            onClick={handleCancel} 
            disabled={isCancelling}
            className="flex-1"
          >
            {isCancelling ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Yes, Cancel
          </Button>
          <Button 
            variant="outline" 
            onClick={() => setShowConfirm(false)}
            disabled={isCancelling}
            className="flex-1"
          >
            Keep Appointment
          </Button>
        </div>
      </div>
    );
  }

  return (
    <Button 
      variant="destructive" 
      onClick={() => setShowConfirm(true)}
      className="w-full sm:w-auto"
    >
      Cancel Appointment
    </Button>
  );
}
