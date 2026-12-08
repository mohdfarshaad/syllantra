"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BRAND } from "@/config/brand";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/app/providers/AuthProvider";
import { getErrorMessage } from "@/lib/api/http";
import { homeForRole } from "@/lib/auth/role-home";
import type { OnboardResult } from "@/lib/types/auth.types";
import { OrgType } from "@/lib/types/organization.type";
import { toast } from "sonner";
import {
  Building2,
  Mail,
  Lock,
  User,
  ArrowRight,
  AtSign,
  MapPin,
  Hash,
  CheckCircle2,
  Clock,
  ShieldCheck,
} from "lucide-react";

type RegisterForm = {
  organizationName: string;
  type: OrgType;
  affiliation: string;
  registrationCode: string;
  city: string;
  adminName: string;
  adminUsername: string;
  adminEmail: string;
  password: string;
};

const EMPTY_FORM: RegisterForm = {
  organizationName: "",
  type: OrgType.SCHOOL,
  affiliation: "",
  registrationCode: "",
  city: "",
  adminName: "",
  adminUsername: "",
  adminEmail: "",
  password: "",
};

export default function RegisterPage() {
  const router = useRouter();
  const { onboard, user, loading } = useAuth();

  const [form, setForm] = useState<RegisterForm>(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<OnboardResult | null>(null);

  useEffect(() => {
    if (!loading && user) {
      router.replace(homeForRole(user.role));
    }
  }, [loading, user, router]);

  const update = <K extends keyof RegisterForm>(key: K, value: RegisterForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (
      !form.organizationName.trim() ||
      !form.adminName.trim() ||
      !form.adminUsername.trim() ||
      !form.adminEmail.trim() ||
      !form.password
    ) {
      toast.error("Fill in the institution and administrator details.");
      return;
    }

    if (form.password.length < 8) {
      toast.error("Choose a password with at least 8 characters.");
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await onboard({
        organizationName: form.organizationName.trim(),
        type: form.type,
        affiliation: form.affiliation.trim() || undefined,
        registrationCode: form.registrationCode.trim() || undefined,
        city: form.city.trim() || undefined,
        adminName: form.adminName.trim(),
        adminUsername: form.adminUsername.trim(),
        adminEmail: form.adminEmail.trim(),
        password: form.password,
      });

      setSubmitted(result);
      toast.success("Application submitted for platform approval");
    } catch (error) {
      toast.error(
        getErrorMessage(error, "We could not submit your institution registration."),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex flex-col justify-between p-6 sm:p-12 bg-background select-none">
        <div className="fixed right-4 top-4 z-50">
          <ThemeToggle />
        </div>

        <div className="max-w-xl mx-auto w-full my-auto">
          <div className="mb-6 flex justify-center">
            <BrandLogo size="lg" href="/" />
          </div>

          <div className="bg-card border border-border/80 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
            <div className="text-center space-y-3">
              <div className="h-14 w-14 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
                  Application received
                </h1>
                <p className="text-xs text-muted-foreground">
                  {submitted.organizationName} has been submitted to the{" "}
                  {BRAND.name} platform team for review.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-900/60 dark:bg-amber-950/30">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-800 dark:text-amber-300">
                <Clock className="h-4 w-4" />
                Status: Pending review
              </div>
              <p className="text-[11px] text-amber-800/80 dark:text-amber-300/80 mt-1">
                {submitted.message}
              </p>
            </div>

            <div className="space-y-3 text-xs text-muted-foreground">
              <div className="flex items-start gap-2">
                <ShieldCheck className="h-4 w-4 text-indigo-600 dark:text-indigo-400 mt-0.5 shrink-0" />
                <p>
                  A platform administrator verifies the institution details before
                  tenant features are enabled.
                </p>
              </div>
              <div className="flex items-start gap-2">
                <Mail className="h-4 w-4 text-indigo-600 dark:text-indigo-400 mt-0.5 shrink-0" />
                <p>
                  Approval is tied to{" "}
                  <span className="font-semibold text-foreground">
                    {submitted.adminEmail}
                  </span>
                  . Sign-in stays disabled until then.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <Button asChild variant="outline" className="flex-1 text-xs h-10">
                <Link href="/landing">Back to home</Link>
              </Button>
              <Button asChild className="flex-1 text-xs h-10">
                <Link href="/login">
                  Go to sign in <ArrowRight className="h-3.5 w-3.5 ml-1" />
                </Link>
              </Button>
            </div>
          </div>
        </div>

        <div className="text-xs text-muted-foreground text-center py-4">
          &copy; {BRAND.copyrightYear} {BRAND.name}. {BRAND.tagline}.
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col justify-between p-6 sm:p-12 bg-background select-none">
      <div className="fixed right-4 top-4 z-50">
        <ThemeToggle />
      </div>

      <div className="max-w-xl mx-auto w-full">
        <div className="mb-6 flex justify-center">
          <BrandLogo size="lg" href="/" />
        </div>

        <div className="bg-card border border-border/80 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="space-y-1.5 text-center">
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
              Register New Institution
            </h1>
            <p className="text-xs text-muted-foreground">
              Submit your school or college for review on {BRAND.name}. The
              administrator account becomes the workspace owner once a platform
              administrator approves the institution.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <fieldset className="space-y-4">
              <legend className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Institution
              </legend>

              <div className="space-y-1.5">
                <label htmlFor="organizationName" className="text-xs font-semibold text-foreground">
                  Institution Name *
                </label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="organizationName"
                    required
                    placeholder="e.g. Apex International Academy"
                    value={form.organizationName}
                    onChange={(event) => update("organizationName", event.target.value)}
                    className="pl-9 h-10 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="type" className="text-xs font-semibold text-foreground">
                    Institution Type
                  </label>
                  <select
                    id="type"
                    value={form.type}
                    onChange={(event) => update("type", event.target.value as OrgType)}
                    className="h-10 w-full px-2.5 text-xs rounded-lg border border-input bg-background font-medium"
                  >
                    <option value={OrgType.SCHOOL}>K-12 School</option>
                    <option value={OrgType.COLLEGE}>College / University</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="affiliation" className="text-xs font-semibold text-foreground">
                    Board / Affiliation
                  </label>
                  <Input
                    id="affiliation"
                    placeholder="e.g. CBSE / State Board"
                    value={form.affiliation}
                    onChange={(event) => update("affiliation", event.target.value)}
                    className="h-10 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="registrationCode" className="text-xs font-semibold text-foreground">
                    Registration Code
                  </label>
                  <div className="relative">
                    <Hash className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="registrationCode"
                      placeholder="e.g. REG-2025-001"
                      value={form.registrationCode}
                      onChange={(event) => update("registrationCode", event.target.value)}
                      className="pl-9 h-10 text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="city" className="text-xs font-semibold text-foreground">
                    City
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="city"
                      placeholder="e.g. Bengaluru"
                      value={form.city}
                      onChange={(event) => update("city", event.target.value)}
                      className="pl-9 h-10 text-xs"
                    />
                  </div>
                </div>
              </div>
            </fieldset>

            <fieldset className="space-y-4 pt-2 border-t border-border/70">
              <legend className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1 pt-4">
                Administrator Account
              </legend>

              <div className="space-y-1.5">
                <label htmlFor="adminName" className="text-xs font-semibold text-foreground">
                  Administrator Full Name *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="adminName"
                    required
                    autoComplete="name"
                    placeholder="e.g. Dr. Arthur Vance"
                    value={form.adminName}
                    onChange={(event) => update("adminName", event.target.value)}
                    className="pl-9 h-10 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="adminUsername" className="text-xs font-semibold text-foreground">
                    Username *
                  </label>
                  <div className="relative">
                    <AtSign className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="adminUsername"
                      required
                      autoComplete="username"
                      placeholder="e.g. arthur.vance"
                      value={form.adminUsername}
                      onChange={(event) => update("adminUsername", event.target.value)}
                      className="pl-9 h-10 text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="adminEmail" className="text-xs font-semibold text-foreground">
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="adminEmail"
                      required
                      type="email"
                      autoComplete="email"
                      placeholder="admin@institution.edu"
                      value={form.adminEmail}
                      onChange={(event) => update("adminEmail", event.target.value)}
                      className="pl-9 h-10 text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="password" className="text-xs font-semibold text-foreground">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    required
                    type="password"
                    autoComplete="new-password"
                    placeholder="Minimum 8 characters"
                    value={form.password}
                    onChange={(event) => update("password", event.target.value)}
                    className="pl-9 h-10 text-xs font-mono"
                  />
                </div>
              </div>
            </fieldset>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold h-10 text-xs shadow-sm cursor-pointer"
            >
              {isSubmitting ? (
                "Submitting application..."
              ) : (
                <>
                  Submit for approval <ArrowRight className="h-4 w-4 ml-1.5" />
                </>
              )}
            </Button>
          </form>

          <div className="text-center text-xs text-muted-foreground pt-2">
            Already registered?{" "}
            <Link href="/login" className="text-primary font-semibold hover:underline">
              Log in to portal
            </Link>
          </div>
        </div>
      </div>

      <div className="text-xs text-muted-foreground text-center py-4">
        &copy; {BRAND.copyrightYear} {BRAND.name}. {BRAND.tagline}.
      </div>
    </div>
  );
}
