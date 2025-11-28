"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { AuthAPI } from "@/lib/api/auth";
import { toast } from "sonner";
import { Calendar } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const form = new FormData(e.currentTarget);
    const email = form.get("email") as string | null;
    const password = form.get("password") as string | null;

    if (!email || !password) {
      toast.error("Email and password are required");
      return;
    }

    try {
      const res = await AuthAPI.login({ email, password });

      if (!res.ok) {
        toast.error("Invalid credentials");
        return;
      }

      const data = await res.json();

      localStorage.setItem("accessToken", data.data.tokens.accessToken);
      localStorage.setItem("refreshToken", data.data.tokens.refreshToken);

      const meRes = await AuthAPI.me();
      if (!meRes.ok) {
        toast.error("Authentication failed");
        return;
      }

      const userRes = await meRes.json();
      console.log("me response:", userRes);

      const user = userRes.data;
      console.log("Navigating user with role:", user.role);

      if (user.role === "SUPER_ADMIN") {
        router.push("/dashboard/super-admin/");
      } else if (user.role === "ORG_ADMIN") {
        router.push("/dashboard/org-admin/");
      } else {
        toast.error("Unauthorized role");
      }
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong");
    }
  };

  return (
    <div className="grid min-h-svh lg:grid-cols-2 bg-yellow-300">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <a className="flex items-center gap-2 font-medium">
            <div className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md">
              <Calendar className="size-4" />
            </div>
            Cohort360
          </a>
        </div>

        <div className="flex flex-1 items-center justify-center bg-gray-100 rounded-3xl">
          <div className="w-full max-w-xs">
            <LoginForm onSubmit={handleSubmit} />
          </div>
        </div>
      </div>

      <div className="bg-muted relative hidden lg:block">
        <Image
          src="/images/gif1.gif"
          alt="Image"
          fill
          className="object-cover dark:opacity-30"
        />
      </div>
    </div>
  );
}
