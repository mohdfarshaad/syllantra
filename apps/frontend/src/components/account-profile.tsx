"use client";

import React, { useState } from "react";
import { useAuth } from "@/app/providers/AuthProvider";
import { getErrorMessage } from "@/lib/api/http";
import { roleLabel } from "@/lib/auth/role-home";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Mail,
  Key,
  CheckCircle2,
  Building,
  Save,
  UserRound,
  ShieldCheck,
  CalendarDays,
} from "lucide-react";

const MIN_PASSWORD_LENGTH = 8;

function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

interface AccountProfileProps {
  organizationLabel: string;
}

export function AccountProfile({ organizationLabel }: AccountProfileProps) {
  const { user, changePassword } = useAuth();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const handlePasswordChange = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!currentPassword || !newPassword) {
      toast.error("Enter your current and new password.");
      return;
    }

    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      toast.error(
        `New password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }

    if (newPassword === currentPassword) {
      toast.error("Choose a password different from your current one.");
      return;
    }

    setIsChangingPassword(true);

    try {
      await changePassword({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Your password was updated");
    } catch (changeError) {
      toast.error(
        getErrorMessage(changeError, "Unable to update your password"),
      );
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-4xl">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
          My Profile &amp; Security
        </h1>
        <p className="text-xs text-muted-foreground mt-1">
          Review the account you are signed in with and update your password.
        </p>
      </div>

      <Card className="border-border/80 shadow-xs">
        <CardHeader className="pb-4 border-b">
          <div className="flex items-center gap-4">
            {user?.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.avatarUrl}
                alt={user.fullName}
                className="h-16 w-16 rounded-2xl object-cover shadow-md"
              />
            ) : (
              <div className="h-16 w-16 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold text-xl shadow-md shadow-indigo-500/20">
                {user?.fullName?.charAt(0) || "U"}
              </div>
            )}

            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle className="text-lg font-bold">
                  {user?.fullName ?? "Signed-in user"}
                </CardTitle>
                {user && (
                  <Badge
                    variant="secondary"
                    className="text-xs bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                  >
                    {roleLabel(user.role)}
                  </Badge>
                )}
              </div>
              <CardDescription className="text-xs flex flex-wrap items-center gap-2">
                <span className="flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5" /> {user?.email ?? "—"}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Building className="h-3.5 w-3.5" />
                  {organizationLabel}
                </span>
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div className="p-3 rounded-lg border bg-muted/30 space-y-1">
              <span className="text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1">
                <UserRound className="h-3 w-3" /> Username
              </span>
              <p className="font-mono font-semibold text-foreground break-all">
                {user?.username ?? "—"}
              </p>
            </div>

            <div className="p-3 rounded-lg border bg-muted/30 space-y-1">
              <span className="text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1">
                <ShieldCheck className="h-3 w-3" /> Account status
              </span>
              <p
                className={`font-semibold flex items-center gap-1.5 ${
                  user?.isActive ? "text-emerald-600" : "text-rose-600"
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {user?.isActive ? "Active" : "Disabled"}
              </p>
            </div>

            <div className="p-3 rounded-lg border bg-muted/30 space-y-1">
              <span className="text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1">
                <CalendarDays className="h-3 w-3" /> Last sign-in
              </span>
              <p className="font-semibold text-foreground">
                {formatDateTime(user?.lastLoginAt)}
              </p>
            </div>

            <div className="p-3 rounded-lg border bg-muted/30 space-y-1">
              <span className="text-[10px] uppercase font-bold text-muted-foreground">
                Organization
              </span>
              <p className="font-semibold text-foreground">
                {organizationLabel}
              </p>
            </div>

            <div className="p-3 rounded-lg border bg-muted/30 space-y-1">
              <span className="text-[10px] uppercase font-bold text-muted-foreground">
                Member since
              </span>
              <p className="font-semibold text-foreground">
                {formatDateTime(user?.createdAt)}
              </p>
            </div>

            <div className="p-3 rounded-lg border bg-muted/30 space-y-1">
              <span className="text-[10px] uppercase font-bold text-muted-foreground">
                Session security
              </span>
              <p className="font-semibold text-emerald-600 flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5" />
                httpOnly cookie session
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/80 shadow-xs">
        <CardHeader className="pb-3 border-b">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Key className="h-4 w-4 text-indigo-600" />
            Change Password
          </CardTitle>
          <CardDescription className="text-xs">
            Use at least {MIN_PASSWORD_LENGTH} characters. You stay signed in
            after the change.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                Current Password *
              </label>
              <Input
                required
                type="password"
                autoComplete="current-password"
                placeholder="••••••••••••"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                className="h-9 text-xs font-mono"
                disabled={isChangingPassword}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                New Password *
              </label>
              <Input
                required
                type="password"
                autoComplete="new-password"
                minLength={MIN_PASSWORD_LENGTH}
                placeholder={`Minimum ${MIN_PASSWORD_LENGTH} characters`}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                className="h-9 text-xs font-mono"
                disabled={isChangingPassword}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                Confirm New Password *
              </label>
              <Input
                required
                type="password"
                autoComplete="new-password"
                minLength={MIN_PASSWORD_LENGTH}
                placeholder="Repeat new password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="h-9 text-xs font-mono"
                disabled={isChangingPassword}
              />
            </div>

            <Button
              type="submit"
              disabled={isChangingPassword}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs h-9 shadow-sm cursor-pointer"
            >
              <Save className="h-4 w-4 mr-1.5" />
              {isChangingPassword ? "Updating..." : "Update Password"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
