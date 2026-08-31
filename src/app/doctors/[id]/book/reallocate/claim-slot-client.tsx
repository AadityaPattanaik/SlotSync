"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { claimWaitlistSlotAction } from "@/server/waitlist-actions";

export function ClaimSlotClient({ slotId }: { slotId: string }) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleClaim = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await claimWaitlistSlotAction(slotId);
      if (res?.error) {
        setError(res.error);
      } else {
        router.push("/dashboard?claimed=true");
      }
    } catch (e: any) {
      setError(e.message || "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mt-8 flex flex-col items-center gap-4">
      {error && (
        <div className="w-full max-w-md p-4 bg-red-50 text-red-600 rounded-lg border border-red-200">
          {error}
        </div>
      )}
      <Button 
        onClick={handleClaim} 
        disabled={isLoading} 
        size="lg"
        className="w-full max-w-md bg-teal-600 hover:bg-teal-700 text-white font-bold"
      >
        {isLoading ? "Claiming..." : "Claim This Slot"}
      </Button>
    </div>
  );
}
