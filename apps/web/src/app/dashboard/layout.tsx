import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { UserRole } from "@/lib/types/user.type";
import DashboardLayoutClient from "./page";

async function getUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;

  if (!token) {
    return null;
  }

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    if (response.ok) {
      return await response.json();
    }
    return null;
  } catch {
    return null;
  }
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <DashboardLayoutClient role={user.role as UserRole}>
      {children}
    </DashboardLayoutClient>
  );
}
