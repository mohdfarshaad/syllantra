"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getErrorMessage } from "@/lib/api/http";
import type {
  CreateUserInput,
  UserRole,
} from "@/lib/types/user.types";
import { useState } from "react";
import { toast } from "sonner";

interface OrganizationOption {
  id: string;
  title: string;
}

interface CreateUserDialogProps {
  triggerText: string;
  allowedRoles: UserRole[];
  organizations?: OrganizationOption[];
  defaultOrganizationId?: string;
  onSubmit: (input: CreateUserInput) => Promise<boolean>;
  isSubmitting: boolean;
}

const MIN_PASSWORD_LENGTH = 8;

const ROLE_LABELS: Record<UserRole, string> = {
  SUPER_ADMIN: "Super Administrator",
  ORG_ADMIN: "Institution Administrator",
  TEACHER: "Teacher",
};

export function CreateUserDialog({
  triggerText,
  allowedRoles,
  organizations,
  defaultOrganizationId,
  onSubmit,
  isSubmitting,
}: CreateUserDialogProps) {
  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>(allowedRoles[0] ?? "TEACHER");
  const [organizationId, setOrganizationId] = useState(
    defaultOrganizationId ?? organizations?.[0]?.id ?? "",
  );

  const requiresOrganization = Boolean(organizations);

  const reset = () => {
    setFullName("");
    setUsername("");
    setEmail("");
    setPassword("");
    setRole(allowedRoles[0] ?? "TEACHER");
    setOrganizationId(defaultOrganizationId ?? organizations?.[0]?.id ?? "");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!fullName.trim() || !username.trim() || !email.trim()) {
      toast.error("Name, username, and email are required.");
      return;
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      toast.error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }

    if (requiresOrganization && !organizationId) {
      toast.error(
        organizations && organizations.length === 0
          ? "Create an institution before adding this account."
          : "Select the institution this account belongs to.",
      );
      return;
    }

    try {
      const created = await onSubmit({
        fullName: fullName.trim(),
        username: username.trim(),
        email: email.trim(),
        password,
        role,
        organizationId: organizationId || undefined,
      });

      if (created) {
        setOpen(false);
        reset();
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to create this account."));
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button variant="default">{triggerText}</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle>Create account</DialogTitle>
          <DialogDescription>
            Add a new user and assign the role they should have.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="fullName">Full name</Label>
              <Input
                id="fullName"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="John Doe"
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="johndoe"
                  autoComplete="off"
                  required
                  disabled={isSubmitting}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="john@example.com"
                  autoComplete="off"
                  required
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="password">Temporary password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
                autoComplete="new-password"
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="role-select">Role</Label>
              <Select
                value={role}
                onValueChange={(value) => setRole(value as UserRole)}
                disabled={isSubmitting || allowedRoles.length === 1}
              >
                <SelectTrigger id="role-select" className="w-full">
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Roles</SelectLabel>
                    {allowedRoles.map((roleOption) => (
                      <SelectItem key={roleOption} value={roleOption}>
                        {ROLE_LABELS[roleOption]}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            {organizations &&
              (organizations.length > 0 ? (
                <div className="grid gap-2">
                  <Label htmlFor="organization-select">
                    Institution{requiresOrganization ? " *" : ""}
                  </Label>
                  <Select
                    value={organizationId}
                    onValueChange={setOrganizationId}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger id="organization-select" className="w-full">
                      <SelectValue placeholder="Select an institution" />
                    </SelectTrigger>
                    <SelectContent>
                      {organizations.map((organization) => (
                        <SelectItem
                          key={organization.id}
                          value={organization.id}
                        >
                          {organization.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300">
                  No institutions exist yet. Create an institution before adding
                  an account.
                </p>
              ))}
          </div>

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={isSubmitting}>
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={
                isSubmitting || (requiresOrganization && !organizationId)
              }
            >
              {isSubmitting ? "Creating..." : "Create account"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
