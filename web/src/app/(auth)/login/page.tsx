"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { AuthAPI } from "@/lib/api/auth";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { useAuth } from "@/app/providers/AuthProvider";
import { Loading } from "@/components/loading";

export default function LoginPage() {
  const { login, user, loading } = useAuth();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user && !loading) {
      if (user.role == "SUPER_ADMIN") {
        router.push("/super-admin");
      } else if (user.role == "ORG_ADMIN") {
        router.push("/org-admin");
      } else {
        router.push("/dashboard");
      }
    }
  }, [user, loading, router]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setIsSubmitting(true);

    const form = new FormData(e.currentTarget);
    const email = form.get("email") as string;
    const password = form.get("password") as string;

    if (!email || !password) {
      toast.error("Email and password are required");
      setIsSubmitting(false);
      return;
    }

    try {
      await login({ email, password });
      toast.success("Login Successful!");
    } catch (err) {
      console.error(err);
      toast.error("Login failed. Please check your credintials");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <Loading title="Checking Authentication" />;
  }

  return (
    <div className="grid min-h-svh lg:grid-cols-2 bg-[#A3D78A]">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <a className="flex items-center gap-2 font-medium">
            <div className=" text-primary-foreground flex size-6 items-center justify-center rounded-md">
              <Image src="/logo.png" alt="logo" width={30} height={30} />
            </div>
            Cohort360
          </a>
        </div>

        <div className="flex flex-1 items-center justify-center bg-gray-100 rounded-3xl">
          <div className="w-full max-w-xs">
            <LoginForm onSubmit={handleSubmit} isSubmitting={isSubmitting} />
          </div>
        </div>
      </div>

      <div className="bg-muted relative hidden lg:block">
        <Image
          src="/images/login.svg"
          alt="Image"
          fill
          className="object-cover dark:opacity-30"
        />
      </div>
    </div>
  );
}
