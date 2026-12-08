import type { Role } from '@prisma/client';

/**
 * Canonical shape of `request.user` after JWT validation.
 * Never includes credential fields.
 */
export interface AuthenticatedUser {
  id: string;
  fullName: string;
  username: string;
  email: string;
  avatarUrl: string | null;
  organizationId: string | null;
  /** Legacy alias kept for services that read `orgId`. */
  orgId: string | null;
  role: Role;
  isActive: boolean;
}
