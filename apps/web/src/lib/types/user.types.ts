export enum UserRole {
  SUPER_ADMIN = "SUPER_ADMIN",
  ORG_ADMIN = "ORG_ADMIN",
  TEACHER = "TEACHER",
}

export interface User {
  id?: string;
  role: UserRole;
  fullName?: string;
  username: string;
  email: string;
  avatarUrl?: string;
  isActive?: boolean;
  lastLoginAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
  organizationId?: string;
}
