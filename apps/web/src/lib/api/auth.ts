import { Login } from "../types/auth.types";
import { http } from "./http";

export const AuthAPI = {
  login: (data: Login) =>
    http("/auth/login", { method: "POST", body: JSON.stringify(data) }),
  refresh: () => http("/auth/refresh", { method: "POST" }),
  me: () => http("/auth/me"),
  logout: () => http("/auth/logout", { method: "POST" }),
};
