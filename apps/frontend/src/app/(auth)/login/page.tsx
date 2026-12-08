"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/app/providers/AuthProvider";
import { BRAND } from "@/config/brand";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { getErrorMessage } from "@/lib/api/http";
import { ActionFailure } from "@/lib/actions/types";
import { homeForRole } from "@/lib/auth/role-home";
import { toast } from "sonner";
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
} from "lucide-react";

function safeNextPath(value: string | null): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

function LoginForm() {
  const { login, user, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const nextParam = safeNextPath(searchParams.get("next"));

  useEffect(() => {
    if (!loading && user) {
      const destination = nextParam ?? homeForRole(user.role);
      router.replace(destination);
    }
  }, [user, loading, router, nextParam]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!email.trim() || !password) {
      toast.error("Enter your email and password to continue.");
      return;
    }

    setIsSubmitting(true);
    setNotice(null);

    try {
      const sessionUser = await login({
        email: email.trim(),
        password,
      });

      const destination = nextParam ?? homeForRole(sessionUser.role);

      toast.success(`Welcome back to ${BRAND.name}`);
      router.replace(destination);
    } catch (error) {
      const message = getErrorMessage(
        error,
        "Unable to sign in. Check your credentials.",
      );

      if (error instanceof ActionFailure && error.status === 403) {
        setNotice(message);
      }

      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background select-none">
      <div className="fixed right-4 top-4 z-50">
        <ThemeToggle />
      </div>

      {/* Left Column: Login Form */}
      <div className="flex flex-col justify-between p-6 sm:p-12 lg:p-16">
        <div>
          <BrandLogo size="lg" href="/" showTagline={false} />
        </div>

        <div className="w-full max-w-md mx-auto my-auto py-8">
          <div className="space-y-2 mb-8">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Sign in to your portal
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Enter your credentials to access the {BRAND.name} management dashboard.
            </p>
          </div>

          {notice && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300 mb-4">
              <p className="font-semibold">Sign-in is not available yet</p>
              <p className="mt-1 leading-relaxed">{notice}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="email" className="text-xs font-semibold text-foreground">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  required
                  type="email"
                  autoComplete="email"
                  placeholder="name@institution.edu"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="pl-9 h-10 text-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-xs font-semibold text-foreground">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs text-primary hover:underline font-medium"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  required
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="pl-9 pr-9 h-10 text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold h-10 text-xs shadow-sm cursor-pointer"
            >
              {isSubmitting ? (
                "Signing in..."
              ) : (
                <>
                  Sign in to Portal <ArrowRight className="h-4 w-4 ml-1.5" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-border/80 text-center text-xs text-muted-foreground">
            Don&apos;t have an institution account?{" "}
            <Link href="/register" className="text-primary font-semibold hover:underline">
              Register your institution
            </Link>
          </div>
        </div>

        <div className="text-xs text-muted-foreground text-center sm:text-left">
          &copy; {BRAND.copyrightYear} {BRAND.name}. {BRAND.tagline}.
        </div>
      </div>

      {/* Right Column: Hero Visual & Benefits */}
      <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.2),transparent_50%)]" />

        <div className="relative z-10 flex justify-end">
          <Badge className="bg-white/10 hover:bg-white/20 text-white border-white/20 text-xs px-3 py-1">
            Institution Workspace
          </Badge>
        </div>

        <div className="relative z-10 max-w-lg space-y-6">
          <div className="inline-flex h-12 w-12 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 items-center justify-center text-indigo-400">
            <GraduationCap className="h-6 w-6" />
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight leading-tight">
            Run attendance, student rosters, and faculty timetables from one console.
          </h2>

          <p className="text-sm text-indigo-200/80 leading-relaxed">
            {BRAND.description} Built for dependable academic workflows with role-aware
            security and institution-scoped data.
          </p>

          <div className="space-y-3 pt-2">
            {[
              "Class attendance rosters with batch marking",
              "Academic structure: classes, divisions, and subjects",
              "Teacher scheduling with timetable conflict checks",
              "Multi-tenant security with role-based access control",
            ].map((feature) => (
              <div
                key={feature}
                className="flex items-center gap-2.5 text-xs text-indigo-100"
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>{feature}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-xs text-indigo-300/60 flex items-center justify-between border-t border-white/10 pt-4">
          <span>{BRAND.portalTitle}</span>
          <span>v{BRAND.version}</span>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
