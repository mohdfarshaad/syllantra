import type {
  CreateStudentInput,
  Student,
  StudentQuery,
  StudentsResponse,
  UpdateStudentInput,
} from "../types/academic.types";
import { api, withQuery } from "./http";

export const StudentsAPI = {
  getAll: (query: StudentQuery = {}) =>
    api.get<StudentsResponse>(withQuery("/students", query)),

  getById: (id: string) => api.get<Student>(`/students/${id}`),

  create: (input: CreateStudentInput) =>
    api.post<Student>("/students", input),

  update: (id: string, input: UpdateStudentInput) =>
    api.put<Student>(`/students/${id}`, input),

  delete: (id: string) =>
    api.delete<{ message: string }>(`/students/${id}`),
};
