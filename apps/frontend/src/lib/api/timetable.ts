import type {
  CreateTimetableInput,
  TimetableQuery,
  TimetableResponse,
  TimetableSlot,
  UpdateTimetableInput,
} from "../types/academic.types";
import { api, withQuery } from "./http";

export const TimetableAPI = {
  getAll: (query: TimetableQuery = {}) =>
    api.get<TimetableResponse>(withQuery("/timetable", query)),

  getById: (id: string) => api.get<TimetableSlot>(`/timetable/${id}`),

  create: (input: CreateTimetableInput) =>
    api.post<TimetableSlot>("/timetable", input),

  update: (id: string, input: UpdateTimetableInput) =>
    api.put<TimetableSlot>(`/timetable/${id}`, input),

  delete: (id: string) =>
    api.delete<{ message: string }>(`/timetable/${id}`),
};
