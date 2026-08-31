import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import Link from "next/link";
import { Building2, MapPin, Phone } from "lucide-react";
import { cn } from "@/lib/utils";

interface ClinicCardProps {
  id: string;
  name: string;
  type: string; // HOSPITAL or LOCAL_CLINIC
  address: string;
  city: string;
  phone: string;
  className?: string;
}

export function ClinicCard({
  id,
  name,
  type,
  address,
  city,
  phone,
  className,
}: ClinicCardProps) {
  const displayType = type.replace("_", " ");
  
  return (
    <Card className={cn(
      "overflow-hidden transition-all duration-300 border-slate-200/60 dark:border-slate-800/60 hover:shadow-lg hover:-translate-y-1 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md group flex flex-col h-full",
      className
    )}>
      <CardHeader className="p-5 pb-3 flex flex-row items-start gap-4 space-y-0">
        <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-100 to-blue-100 dark:from-indigo-900/40 dark:to-blue-900/40 text-indigo-700 dark:text-indigo-300 shadow-inner shrink-0">
          <Building2 className="h-8 w-8 opacity-70" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-lg text-slate-900 dark:text-white truncate" title={name}>
            {name}
          </h3>
          <p className="text-indigo-600 dark:text-indigo-400 font-medium text-xs capitalize mt-0.5">
            {displayType.toLowerCase()}
          </p>
        </div>
      </CardHeader>
      
      <CardContent className="p-5 pt-3 pb-4 flex-1">
        <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
          <div className="flex items-start gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
            <span className="line-clamp-2">{address}, {city}</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4 shrink-0 text-slate-400" />
            <span className="truncate">{phone}</span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-5 pt-0 mt-auto">
        <Link 
          href={`/clinics/${id}`}
          className={cn(buttonVariants({ variant: "outline" }), "w-full transition-all group-hover:bg-slate-50 dark:group-hover:bg-slate-800")}
        >
          View Doctors
        </Link>
      </CardFooter>
    </Card>
  );
}
