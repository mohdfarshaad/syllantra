/**
 * Centralized Brand Configuration for Syllantra
 *
 * This is the single source of truth for all branding throughout the frontend.
 * To rebrand the application in the future, simply update the values in this file
 * and replace the brand logo assets without modifying individual components.
 */

export const BRAND = {
  name: "Syllantra",
  shortName: "Syllantra",
  tagline: "One platform for modern education management",
  description:
    "A multi-tenant education management platform for schools and colleges, covering students, staff, classes, subjects, timetabling, and daily attendance.",
  logoText: "Syllantra",
  supportEmail: "support@syllantra.com",
  version: "2.5.0",
  portalTitle: "Education Management Operating System",
  copyrightYear: 2026,
  companyName: "Syllantra Technologies",
  websiteUrl: "https://syllantra.com",
} as const;

export type BrandConfig = typeof BRAND;
