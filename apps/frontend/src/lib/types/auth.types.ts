import type { OrgType } from "./organization.type";
import type { OrganizationStatus } from "./organization.type";
import type { User } from "./user.types";

export interface LoginInput {
  email: string;
  password: string;
}

export interface Login {
  email: string;
  password: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export interface OnboardTenantInput {
  organizationName: string;
  type?: OrgType;
  affiliation?: string;
  registrationCode?: string;
  organizationEmail?: string;
  phone?: string;
  website?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  academicYear?: string;
  timezone?: string;
  adminName: string;
  adminUsername: string;
  adminEmail: string;
  password: string;
  initialClasses?: string[];
}

export interface AuthSession {
  user: User;
}

export interface OnboardResult {
  organizationId: string;
  organizationName: string;
  status: OrganizationStatus;
  adminEmail: string;
  message: string;
}

export interface RefreshResponse {
  success: boolean;
  user: User;
}
