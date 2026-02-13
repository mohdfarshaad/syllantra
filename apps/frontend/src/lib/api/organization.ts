import { Organization } from "../types/organization.type";
import { http } from "./http";

export const OrganizationAPI = {
  create: (data: Organization) =>
    http("/organizations", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: string, data: Partial<Organization>) =>
    http(`/organizations/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    http(`/organizations/${id}`, {
      method: "DELETE",
    }),

  getById: (id: string) =>
    http(`/organizations/${id}`, {
      method: "GET",
    }),

  getAll: (params?: { page?: number; limit?: number; type?: string }) => {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append("page", params.page.toString());
    if (params?.limit) queryParams.append("limit", params.limit.toString());
    if (params?.type) queryParams.append("type", params.type);

    const queryString = queryParams.toString();
    const url = queryString
      ? `/organizations?${queryString}`
      : "/organizations";

    return http(url, { method: "GET" });
  },
};
