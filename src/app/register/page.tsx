import { RegisterForm } from "./register-form";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const session = await getSession();
  const resolvedSearchParams = await searchParams;
  const callbackUrl = resolvedSearchParams.callbackUrl;

  if (session.isLoggedIn) {
    redirect("/");
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 relative overflow-hidden p-4 md:p-8">
      {/* Dynamic Background matching landing page */}
      <div className="absolute inset-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[50%] h-[50%] rounded-full bg-teal-100/60 dark:bg-teal-900/20 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[50%] h-[50%] rounded-full bg-blue-100/60 dark:bg-blue-900/20 blur-[120px]" />
      </div>
      
      <div className="w-full max-w-md relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <RegisterForm callbackUrl={callbackUrl} />
      </div>
    </div>
  );
}
