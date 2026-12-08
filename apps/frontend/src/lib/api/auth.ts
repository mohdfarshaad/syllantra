import type {
  AuthSession,
  ChangePasswordInput,
  LoginInput,
  OnboardResult,
  OnboardTenantInput,
  RefreshResponse,
} from "../types/auth.types";
import type { User } from "../types/user.types";
import { api } from "./http";

export const AuthAPI = {
  login: (input: LoginInput) => api.post<AuthSession>("/auth/login", input),

  me: () => api.get<User>("/auth/me"),

  logout: () => api.post<{ message: string }>("/auth/logout"),

  refresh: () => api.post<RefreshResponse>("/auth/refresh"),

  onboard: (input: OnboardTenantInput) =>
    api.post<OnboardResult>("/auth/onboard", input),

  changePassword: (input: ChangePasswordInput) =>
    api.post<{ message: string }>("/auth/password", input),
};
