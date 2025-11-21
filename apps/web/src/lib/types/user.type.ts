export enum Role {
  SUPER_ADMIN,
  ORG_ADMIN,
}

export interface User {
  id: string;
  role: Role;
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
