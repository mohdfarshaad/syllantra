import { User, UserRole } from "../types/user.types";
import { http } from "./http";

export const UsersAPI = {
  create: (data: User) =>
    http("/users", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: User) =>
    http(`/users/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: string) => http(`/users/${id}`, { method: "DELETE" }),
  getById: (id: string) => http(`/users/${id}`, { method: "GET" }),
  getAll: (params?: { page: number; limit: number; role: UserRole }) => {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append("page", params.page.toString());
    if (params?.limit) queryParams.append("limit", params.limit.toString());
    if (params?.role) queryParams.append("role", params.role);

    const queryString = queryParams.toString();
    const url = queryString ? `/users?${queryString}` : "/users";

    return http(url, { method: "GET" });
  },
};
