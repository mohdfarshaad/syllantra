import { User } from "../types/user.types";
import { http } from "./http";

export const UsersAPI = {
  create: (data: User) =>
    http("/users", { method: "POST", body: JSON.stringify(data) }),
};
