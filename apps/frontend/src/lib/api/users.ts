import type {
  CreateUserInput,
  UpdateUserInput,
  User,
  UserQuery,
  UsersResponse,
} from "../types/user.types";
import { api, withQuery } from "./http";

export const UsersAPI = {
  getAll: (query: UserQuery = {}) =>
    api.get<UsersResponse>(withQuery("/users", query)),

  getById: (id: string) => api.get<User>(`/users/${id}`),

  create: (input: CreateUserInput) => api.post<User>("/users", input),

  update: (id: string, input: UpdateUserInput) =>
    api.put<User>(`/users/${id}`, input),

  disable: (id: string) =>
    api.put<{ message: string }>(`/users/${id}/disable`),

  activate: (id: string) =>
    api.put<{ message: string }>(`/users/${id}/activate`),

  delete: (id: string) => api.delete<{ message: string }>(`/users/${id}`),
};
