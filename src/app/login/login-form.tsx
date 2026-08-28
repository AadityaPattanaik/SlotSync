"use client";

import { useTransition } from "react";
import { loginAction, quickLoginAction } from "@/server/auth-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, ArrowRight } from "lucide-react";
import Link from "next/link";

export function LoginForm({ callbackUrl }: { callbackUrl?: string }) {
  const [isPending, startTransition] = useTransition();

  const handleLogin = (formData: FormData) => {
    startTransition(async () => {
      const result = await loginAction(formData);
      if (result?.error) {
        toast.error(result.error);
      } else {
        toast.success("Successfully logged in");
      }
    });
  };

  const handleQuickLogin = (role: string, email: string) => {
    startTransition(async () => {
      const result = await quickLoginAction(role, email);
      if (result?.error) {
        toast.error(result.error);
      } else {
        toast.success(`Logged in as ${role}`);
      }
    });
  };

  return (
    <Card className="w-full border-slate-200/60 dark:border-slate-800/60 shadow-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-2xl overflow-hidden">
      <CardHeader className="space-y-3 pb-6 pt-8 px-8 text-center">
        <div className="mx-auto bg-gradient-to-br from-teal-500 to-blue-600 w-12 h-12 rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/20 mb-2">
          <span className="text-white font-bold text-xl leading-none">S</span>
        </div>
        <CardTitle className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Welcome back
        </CardTitle>
        <CardDescription className="text-slate-500 dark:text-slate-400 text-sm">
          Enter your credentials to access your account
        </CardDescription>
      </CardHeader>

      <CardContent className="px-8 pb-8">
        <form action={handleLogin} className="space-y-5">
          <div className="space-y-2.5">
            <Label htmlFor="emailOrPhone" className="text-slate-700 dark:text-slate-300 font-medium">
              Email or Phone
            </Label>
            <Input
              id="emailOrPhone"
              name="emailOrPhone"
              placeholder="m@example.com or +919876543210"
              required
              disabled={isPending}
            />
          </div>
          {callbackUrl && <input type="hidden" name="redirectTo" value={callbackUrl} />}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className="text-slate-700 dark:text-slate-300 font-medium">
                Password
              </Label>
              <Link href="/forgot-password" className="text-sm font-medium text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 transition-colors">
                Forgot password?
              </Link>
            </div>
            <Input
              id="password"
              name="password"
              type="password"
              required
              disabled={isPending}
            />
          </div>

          <Button
            className="w-full mt-2 group"
            size="lg"
            type="submit"
            disabled={isPending}
          >
            {isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <>
                Sign In
                <ArrowRight className="ml-2 h-4 w-4 opacity-70 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </Button>
        </form>

        {/* Quick Login Section - Styled to look like a secondary dev option */}
        <div className="mt-8 pt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-slate-200 dark:border-slate-800"></div>
            </div>
            <div className="relative flex justify-center">
              <span className="px-2 bg-white/90 dark:bg-slate-900/90 text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Quick Login (Demo)
              </span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <Button
              variant="outline"
              onClick={() => handleQuickLogin("PATIENT", "amit.patient@example.com")}
              disabled={isPending}
            >
              Patient
            </Button>
            <Button
              variant="outline"
              onClick={() => handleQuickLogin("DOCTOR", "dr.anjali@example.com")}
              disabled={isPending}
            >
              Doctor
            </Button>
            <Button
              variant="outline"
              onClick={() => handleQuickLogin("RECEPTIONIST", "reception.citygen@example.com")}
              disabled={isPending}
              className="sm:col-span-2"
            >
              Receptionist
            </Button>
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex flex-col space-y-3 border-t border-slate-100 dark:border-slate-800/50 px-8 py-6 bg-slate-50/50 dark:bg-slate-900/50">
        <div className="text-sm text-center text-slate-500 dark:text-slate-400">
          Don&apos;t have an account?{" "}
          <Link href={callbackUrl ? `/register?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/register"} className="text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 font-semibold transition-colors">
            Sign up
          </Link>
        </div>
        <div className="text-sm text-center text-slate-500 dark:text-slate-400">
          <Link href="/book" className="text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-medium transition-colors">
            Continue as Guest
          </Link>
        </div>
      </CardFooter>
    </Card>
  );
}
