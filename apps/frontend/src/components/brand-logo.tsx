"use client";

import React from "react";
import Link from "next/link";
import { BRAND } from "@/config/brand";
import { GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  showTagline?: boolean;
  showText?: boolean;
  href?: string;
  useShortName?: boolean;
}

export function BrandLogo({
  className,
  size = "md",
  showTagline = false,
  showText = true,
  href,
  useShortName = false,
}: BrandLogoProps) {
  const sizeMap = {
    sm: {
      iconBox: "h-7 w-7 rounded-lg",
      iconSize: "h-4 w-4",
      title: "text-base font-bold",
      tagline: "text-[10px]",
    },
    md: {
      iconBox: "h-9 w-9 rounded-xl",
      iconSize: "h-5 w-5",
      title: "text-lg font-bold",
      tagline: "text-xs",
    },
    lg: {
      iconBox: "h-11 w-11 rounded-2xl",
      iconSize: "h-6 w-6",
      title: "text-xl font-extrabold",
      tagline: "text-xs",
    },
    xl: {
      iconBox: "h-14 w-14 rounded-2xl",
      iconSize: "h-8 w-8",
      title: "text-2xl font-black",
      tagline: "text-sm",
    },
  };

  const selectedSize = sizeMap[size];
  const displayName = useShortName ? BRAND.shortName : BRAND.name;

  const content = (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <div
        className={cn(
          "relative flex items-center justify-center bg-linear-to-br from-indigo-600 via-blue-600 to-indigo-700 text-white shadow-md shadow-indigo-500/25 shrink-0 transition-transform hover:scale-105",
          selectedSize.iconBox
        )}
      >
        <GraduationCap className={selectedSize.iconSize} />
        <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 border border-white dark:border-zinc-900"></span>
        </span>
      </div>

      {showText && (
        <div className="flex flex-col text-left">
          <div className="flex items-center gap-1.5 leading-none">
            <span
              className={cn(
                "tracking-tight text-foreground font-heading",
                selectedSize.title
              )}
            >
              {displayName}
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
              v{BRAND.version.split(".").slice(0, 2).join(".")}
            </span>
          </div>
          {showTagline && (
            <span
              className={cn(
                "text-muted-foreground font-normal tracking-normal mt-0.5",
                selectedSize.tagline
              )}
            >
              {BRAND.tagline}
            </span>
          )}
        </div>
      )}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="inline-block hover:opacity-95 transition-opacity">
        {content}
      </Link>
    );
  }

  return content;
}
