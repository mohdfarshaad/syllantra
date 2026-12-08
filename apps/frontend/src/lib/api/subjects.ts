import type {
  CreateSubjectInput,
  Subject,
  SubjectsResponse,
  UpdateSubjectInput,
} from "../types/academic.types";
import { api, withQuery } from "./http";

export const SubjectsAPI = {
  getAll: (query: { page?: number; limit?: number; search?: string } = {}) =>
    api.get<SubjectsResponse>(withQuery("/subjects", query)),

  getById: (id: string) => api.get<Subject>(`/subjects/${id}`),

  create: (input: CreateSubjectInput) =>
    api.post<Subject>("/subjects", input),

  update: (id: string, input: UpdateSubjectInput) =>
    api.put<Subject>(`/subjects/${id}`, input),

  delete: (id: string) =>
    api.delete<{ message: string }>(`/subjects/${id}`),
};
