import { http } from "../http";

export const UsersAPI = {
  create: (data) =>
    http("/users", { method: "POST", body: JSON.stringify(data) }),
};
