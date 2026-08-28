import Link from "next/link";
import { Button } from "@/components/ui/button";
import { UserX } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function DoctorNotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 p-4">
      <Card className="max-w-md w-full shadow-lg border-slate-200 dark:border-slate-800">
        <CardContent className="pt-10 pb-8 px-6 text-center">
          <div className="flex justify-center mb-6">
            <div className="h-20 w-20 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center">
              <UserX className="h-10 w-10 text-slate-400" />
            </div>
          </div>
          
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">
            Provider Not Found
          </h1>
          
          <p className="text-slate-600 dark:text-slate-400 mb-8">
            We couldn&apos;t find the doctor or clinic you were looking for. The profile may have been removed or the link might be broken.
          </p>
          
          <Link href="/doctors" className="w-full">
            <Button className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold">
              Browse Available Doctors
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
