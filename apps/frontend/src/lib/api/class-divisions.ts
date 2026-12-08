import type {
  ClassDivision,
  ClassDivisionsResponse,
  CreateClassDivisionInput,
  UpdateClassDivisionInput,
} from "../types/academic.types";
import { api, withQuery } from "./http";

export const ClassDivisionsAPI = {
  getAll: (query: { page?: number; limit?: number; search?: string } = {}) =>
    api.get<ClassDivisionsResponse>(withQuery("/class-divisions", query)),

  getById: (id: string) =>
    api.get<ClassDivision>(`/class-divisions/${id}`),

  create: (input: CreateClassDivisionInput) =>
    api.post<ClassDivision>("/class-divisions", input),

  update: (id: string, input: UpdateClassDivisionInput) =>
    api.put<ClassDivision>(`/class-divisions/${id}`, input),

  delete: (id: string) =>
    api.delete<{ message: string }>(`/class-divisions/${id}`),
};
