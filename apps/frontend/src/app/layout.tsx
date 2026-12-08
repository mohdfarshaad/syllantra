import type { Metadata } from "next";
import "@/styles/globals.css";
import { BRAND } from "@/config/brand";
import { AuthProvider } from "./providers/AuthProvider";
import { OrgDataProvider } from "./providers/OrgDataProvider";
import { ThemeProvider } from "./providers/ThemeProvider";
import { Toaster } from "sonner";

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("syllantra-theme");var d=t==="dark"||((!t||t==="system")&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);document.documentElement.style.colorScheme=d?"dark":"light";}catch(e){}})();`;

export const metadata: Metadata = {
  title: {
    default: `${BRAND.name} — ${BRAND.tagline}`,
    template: `%s | ${BRAND.name}`,
  },
  description: BRAND.description,
  icons: "/app_logo.png",
  openGraph: {
    title: `${BRAND.name} — ${BRAND.portalTitle}`,
    description: BRAND.description,
    siteName: BRAND.name,
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <ThemeProvider>
          <AuthProvider>
            <OrgDataProvider>{children}</OrgDataProvider>
          </AuthProvider>
        </ThemeProvider>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
