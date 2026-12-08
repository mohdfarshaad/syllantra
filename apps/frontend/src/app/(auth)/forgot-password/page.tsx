"use client";

import React from "react";
import Link from "next/link";
import { BRAND } from "@/config/brand";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { ArrowLeft, KeyRound, ShieldCheck, UserCog } from "lucide-react";

const STEPS = [
  {
    icon: KeyRound,
    title: "Already signed in?",
    description:
      "Open My Profile from the dashboard and use Change Password. You stay signed in after the change.",
  },
  {
    icon: UserCog,
    title: "Teachers and institution administrators",
    description:
      "Passwords can only be changed by the account owner. If you cannot sign in, ask your platform administrator to review your account.",
  },
  {
    icon: ShieldCheck,
    title: "Platform super administrators",
    description:
      "Platform administrators manage every account record and can restore access by recreating an account with a new temporary password.",
  },
];

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen flex flex-col justify-between p-6 sm:p-12 bg-background select-none">
      <div className="fixed right-4 top-4 z-50">
        <ThemeToggle />
      </div>

      <div className="max-w-md mx-auto w-full my-auto">
        <div className="mb-6 flex justify-center">
          <BrandLogo size="lg" href="/" />
        </div>

        <div className="bg-card border border-border/80 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="space-y-1.5 text-center">
            <div className="h-12 w-12 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-600 mx-auto flex items-center justify-center">
              <KeyRound className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
              Password help
            </h1>
            <p className="text-xs text-muted-foreground">
              {BRAND.name} does not send self-service reset emails. Passwords can
              only be changed by the signed-in account owner, or by recreating
              the account through a platform administrator.
            </p>
          </div>

          <div className="space-y-3">
            {STEPS.map((step) => (
              <div
                key={step.title}
                className="flex items-start gap-3 rounded-lg border border-border/60 bg-muted/30 p-3"
              >
                <div className="h-8 w-8 shrink-0 rounded-md bg-primary/10 text-primary flex items-center justify-center">
                  <step.icon className="h-4 w-4" />
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-foreground">{step.title}</p>
                  <p className="text-[11px] leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <Button asChild variant="outline" size="sm" className="w-full text-xs">
            <Link href={`mailto:${BRAND.supportEmail}`}>
              Contact {BRAND.supportEmail}
            </Link>
          </Button>

          <div className="text-center pt-2">
            <Link
              href="/login"
              className="inline-flex items-center text-xs font-semibold text-primary hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5 mr-1" />
              Back to Sign In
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
