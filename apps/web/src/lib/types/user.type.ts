export enum UserRole {
  SUPER_ADMIN = "superAdmin",
  ORG_ADMIN = "orgAdmin",
}

export interface User {
  id: string;
  role: UserRole;
  fullName: string;
  username: string;
  email: string;
  avatarUrl?: string;
  isActive?: boolean;
  lastLoginAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
  organizationId?: string;
}
