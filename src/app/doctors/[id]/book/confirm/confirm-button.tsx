"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { createBookingAction } from "@/server/booking-actions";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface ConfirmBookingButtonProps {
  doctorId: string;
  slotId: string;
}

export function ConfirmBookingButton({ doctorId, slotId }: ConfirmBookingButtonProps) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleBooking = () => {
    startTransition(async () => {
      const result = await createBookingAction(doctorId, slotId);
      
      if (result.error) {
        toast.error(result.error);
      } else if (result.success && result.bookingId) {
        toast.success("Appointment booked successfully!");
        router.push(`/doctors/${doctorId}/book/success?bookingId=${result.bookingId}`);
      }
    });
  };

  return (
    <Button 
      onClick={handleBooking} 
      disabled={isPending}
      className="w-full sm:w-auto min-w-[200px] bg-teal-600 hover:bg-teal-700 text-white font-bold text-lg h-12 shadow-md shadow-teal-500/20"
    >
      {isPending ? (
        <>
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Confirming...
        </>
      ) : (
        "Confirm Appointment"
      )}
    </Button>
  );
}
