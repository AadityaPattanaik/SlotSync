"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { toast } from "sonner";
import { useState } from "react";
import { Loader2, UserPlus } from "lucide-react";
import { registerAction } from "@/server/auth-actions";

export function RegisterForm({ callbackUrl }: { callbackUrl?: string }) {
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    
    const formData = new FormData(e.currentTarget);
    if (callbackUrl) {
      formData.append("callbackUrl", callbackUrl);
    }
    
    try {
      const result = await registerAction(formData);
      if (result?.error) {
        toast.error(result.error);
        setIsLoading(false);
      }
      // If successful, the action will redirect automatically
    } catch (error) {
      toast.error("An unexpected error occurred during registration");
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full border-slate-200/60 dark:border-slate-800/60 shadow-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-2xl overflow-hidden">
      <CardHeader className="space-y-3 pb-6 pt-8 px-8 text-center">
        <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-500 to-blue-600 shadow-xl shadow-teal-500/20 mb-4 mx-auto">
          <span className="text-white font-bold text-xl leading-none">S</span>
        </div>
        <CardTitle className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Create an Account
        </CardTitle>
        <CardDescription className="text-slate-500 dark:text-slate-400 text-sm">
          Join SlotSync to manage your healthcare journey
        </CardDescription>
      </CardHeader>
      
      <CardContent className="px-8 pb-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2.5">
            <Label htmlFor="name" className="text-slate-700 dark:text-slate-300 font-medium">Full Name</Label>
            <Input 
              id="name" 
              name="name" 
              placeholder="John Doe" 
              required 
              disabled={isLoading}
            />
          </div>
          <div className="space-y-2.5">
            <Label htmlFor="email" className="text-slate-700 dark:text-slate-300 font-medium">Email Address</Label>
            <Input 
              id="email" 
              name="email" 
              type="email" 
              placeholder="m@example.com" 
              required 
              disabled={isLoading}
            />
          </div>
          <div className="space-y-2.5">
            <Label htmlFor="phone" className="text-slate-700 dark:text-slate-300 font-medium">Phone Number</Label>
            <Input 
              id="phone" 
              name="phone" 
              type="tel" 
              placeholder="+91 98765 43210" 
              required 
              disabled={isLoading}
            />
          </div>
          <div className="space-y-2.5">
            <Label htmlFor="password" className="text-slate-700 dark:text-slate-300 font-medium">Password</Label>
            <Input 
              id="password" 
              name="password" 
              type="password" 
              required 
              disabled={isLoading}
            />
          </div>
          <Button 
            className="w-full mt-2 group" 
            size="lg"
            type="submit" 
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <>
                Sign Up
                <UserPlus className="ml-2 h-4 w-4 opacity-70 group-hover:scale-110 transition-transform" />
              </>
            )}
          </Button>
        </form>
      </CardContent>
      
      <CardFooter className="flex justify-center border-t border-slate-100 dark:border-slate-800/50 px-8 py-6 bg-slate-50/50 dark:bg-slate-900/50">
        <div className="text-sm text-center text-slate-500 dark:text-slate-400">
          Already have an account?{" "}
          <Link href={callbackUrl ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/login"} className="text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 font-semibold transition-colors">
            Sign in
          </Link>
        </div>
      </CardFooter>
    </Card>
  );
}
