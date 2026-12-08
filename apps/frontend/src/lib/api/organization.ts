import type {
  CreateOrganizationInput,
  Organization,
  OrganizationOverview,
  OrganizationQuery,
  OrganizationsResponse,
  OrganizationStats,
  PlatformStats,
  UpdateOrganizationInput,
} from "../types/organization.type";
import { api, withQuery } from "./http";

export const OrganizationAPI = {
  getAll: (query: OrganizationQuery = {}) =>
    api.get<OrganizationsResponse>(withQuery("/organizations", query)),

  getById: (id: string) =>
    api.get<Organization>(`/organizations/${id}`),

  getCurrent: () =>
    api.get<Organization>("/organizations/current"),

  getStats: () =>
    api.get<OrganizationStats>("/organizations/stats"),

  getPlatformStats: () =>
    api.get<PlatformStats>("/organizations/platform/stats"),

  getOverview: () =>
    api.get<OrganizationOverview[]>("/organizations/platform/overview"),

  create: (input: CreateOrganizationInput) =>
    api.post<Organization>("/organizations", input),

  update: (id: string, input: UpdateOrganizationInput) =>
    api.put<Organization>(`/organizations/${id}`, input),

  updateCurrent: (input: UpdateOrganizationInput) =>
    api.put<Organization>("/organizations/current", input),

  delete: (id: string) =>
    api.delete<{ message: string }>(`/organizations/${id}`),
};
