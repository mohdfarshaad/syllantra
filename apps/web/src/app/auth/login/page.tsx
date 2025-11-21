import { Calendar } from "lucide-react";

import { LoginForm } from "@/components/login-form";
import Image from "next/image";
import { useRouter } from "next/router";
import { AuthAPI } from "@/lib/api/auth";
import { toast } from "sonner";

export default function LoginPage() {
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefaults();

    const email = e.target.value;
    const password = e.target.value;

    try {
      const res = await AuthAPI.login({ email, password });

      if (!res.ok) {
        toast.error("Invalid Credentials");
        return;
      }

      const data = await res.json();

      localStorage.setItem("accessToken", data.accessToken);
      localStorage.setItem("refreshToken", data.refreshToken);

      const meRes = await AuthAPI.me();
      if (!meRes.ok) {
        toast.error("Authentication failed");
        return;
      }

      const user = await meRes.json();

      // Redirect based on role
      switch (user.role) {
        case "SUPER_ADMIN":
          router.push("/dashboard/super-admin");
          break;
        case "ORG_ADMIN":
          router.push("/dashboard/org-admin");
          break;
        default:
          toast.error("Unauthorized role");
      }
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong ");
    }
  };
  return (
    <div className="grid min-h-svh lg:grid-cols-2 bg-yellow-300">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <a href="#" className="flex items-center gap-2 font-medium">
            <div className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md">
              <Calendar className="size-4" />
            </div>
            Cohort360
          </a>
        </div>
        <div className="flex flex-1 items-center justify-center bg-gray-100 rounded-3xl">
          <div className="w-full max-w-xs">
            <LoginForm {...handleSubmit} />
          </div>
        </div>
      </div>
      <div className="bg-muted relative hidden lg:block">
        <Image
          src="/images/gif1.gif"
          alt="Image"
          className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
        />
      </div>
    </div>
  );
}
