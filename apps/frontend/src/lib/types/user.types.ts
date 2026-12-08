export type UserRole = "SUPER_ADMIN" | "ORG_ADMIN" | "TEACHER";

export interface User {
  id: string;
  fullName: string;
  username: string;
  email: string;
  role: UserRole;
  avatarUrl: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  organizationId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface UsersResponse {
  users: User[];
  pagination: Pagination;
}

export interface CreateUserInput {
  fullName: string;
  username: string;
  email: string;
  password: string;
  role?: UserRole;
  organizationId?: string;
}

export interface UpdateUserInput {
  fullName?: string;
  username?: string;
  email?: string;
  avatarUrl?: string;
  isActive?: boolean;
}

export interface UserQuery {
  page?: number;
  limit?: number;
  role?: UserRole;
  search?: string;
  organizationId?: string;
}
