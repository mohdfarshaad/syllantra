import type { Pagination, User } from "./user.types";

export enum OrgType {
  SCHOOL = "SCHOOL",
  COLLEGE = "COLLEGE",
}

export enum OrganizationStatus {
  PENDING = "PENDING",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
}

export interface AttendanceSummary {
  present: number;
  absent: number;
  late: number;
  excused: number;
  total: number;
  percentage: number;
}

export interface OrganizationCounts {
  users: number;
  classDivisions: number;
  subjects: number;
}

export interface Organization {
  id: string;
  title: string;
  type: OrgType | null;
  bio: string | null;
  affiliation: string | null;
  registrationCode: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  postalCode: string | null;
  country: string | null;
  principalName: string | null;
  adminName: string | null;
  adminEmail: string | null;
  adminPhone: string | null;
  academicYear: string | null;
  timezone: string | null;
  logoUrl: string | null;
  status: OrganizationStatus;
  reviewNote: string | null;
  approvedAt: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: OrganizationCounts;
  totalStudents?: number;
  todayAttendance?: AttendanceSummary;
}

export interface OrganizationOverview extends Organization {
  totalStudents: number;
  todayAttendance: {
    present: number;
    total: number;
    percentage: number;
  };
}

export interface OrganizationStats {
  totalStudents: number;
  totalTeachers: number;
  totalClasses: number;
  totalSubjects: number;
  todayAttendance: AttendanceSummary;
}

export interface PlatformStats {
  totalOrganizations: number;
  totalSchools: number;
  totalColleges: number;
  totalUsers: number;
  totalTeachers: number;
  totalStudents: number;
  totalClasses: number;
  totalSubjects: number;
  todayAttendance: AttendanceSummary;
  pendingOrganizations: number;
}

export interface OrganizationsResponse {
  organizations: Organization[];
  pagination: Pagination;
}

export interface OrganizationQuery {
  page?: number;
  limit?: number;
  type?: OrgType;
  status?: OrganizationStatus;
  search?: string;
}

export type CreateOrganizationInput = {
  title: string;
  type?: OrgType;
  bio?: string;
  affiliation?: string;
  registrationCode?: string;
  email?: string;
  phone?: string;
  website?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  principalName?: string;
  adminName?: string;
  adminEmail?: string;
  adminPhone?: string;
  academicYear?: string;
  timezone?: string;
  logoUrl?: string;
};

export type UpdateOrganizationInput = Partial<CreateOrganizationInput>;

export interface OrganizationDetail extends Organization {
  users?: User[];
}
