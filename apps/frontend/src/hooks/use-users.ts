import { getErrorMessage } from "@/lib/api/http";
import { UsersAPI } from "@/lib/api/users";
import type {
  CreateUserInput,
  UpdateUserInput,
  User,
  UserQuery,
  UsersResponse,
} from "@/lib/types/user.types";
import { useCallback, useState } from "react";

interface UseUsersReturn {
  user: User | null;
  users: User[];
  pagination: UsersResponse["pagination"] | null;
  loading: boolean;
  error: string | null;
  fetchUserById: (id: string) => Promise<User | null>;
  fetchAllUsers: (query?: UserQuery) => Promise<void>;
  createUser: (input: CreateUserInput) => Promise<User | null>;
  updateUser: (id: string, input: UpdateUserInput) => Promise<User | null>;
  toggleUserActive: (user: User) => Promise<User | null>;
  deleteUser: (id: string) => Promise<boolean>;
  clearError: () => void;
}

export function useUsers(): UseUsersReturn {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [pagination, setPagination] = useState<UsersResponse["pagination"] | null>(
    null,
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUserById = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);

    try {
      const data = await UsersAPI.getById(id);
      setUser(data);
      return data;
    } catch (loadError) {
      setError(getErrorMessage(loadError, "Unable to load this account"));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAllUsers = useCallback(async (query: UserQuery = {}) => {
    setLoading(true);
    setError(null);

    try {
      const response = await UsersAPI.getAll(query);
      setUsers(response.users);
      setPagination(response.pagination);
    } catch (loadError) {
      setError(getErrorMessage(loadError, "Unable to load accounts"));
    } finally {
      setLoading(false);
    }
  }, []);

  const createUser = useCallback(async (input: CreateUserInput) => {
    setLoading(true);
    setError(null);

    try {
      const created = await UsersAPI.create(input);
      setUsers((current) => [created, ...current]);
      setPagination((current) =>
        current
          ? { ...current, total: current.total + 1 }
          : { total: 1, page: 1, limit: 10, totalPages: 1 },
      );
      return created;
    } catch (createError) {
      setError(getErrorMessage(createError, "Unable to create this account"));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateUser = useCallback(async (id: string, input: UpdateUserInput) => {
    setLoading(true);
    setError(null);

    try {
      const updated = await UsersAPI.update(id, input);
      setUsers((current) =>
        current.map((item) => (item.id === id ? updated : item)),
      );
      setUser((current) => (current?.id === id ? updated : current));
      return updated;
    } catch (updateError) {
      setError(getErrorMessage(updateError, "Unable to update this account"));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const toggleUserActive = useCallback(async (target: User) => {
    setLoading(true);
    setError(null);

    try {
      if (target.isActive) {
        await UsersAPI.disable(target.id);
      } else {
        await UsersAPI.activate(target.id);
      }

      const nextIsActive = !target.isActive;
      setUsers((current) =>
        current.map((item) =>
          item.id === target.id ? { ...item, isActive: nextIsActive } : item,
        ),
      );

      return { ...target, isActive: nextIsActive };
    } catch (toggleError) {
      setError(
        getErrorMessage(toggleError, "Unable to change this account's status"),
      );
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteUser = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);

    try {
      await UsersAPI.delete(id);
      setUsers((current) => current.filter((item) => item.id !== id));
      setUser((current) => (current?.id === id ? null : current));
      setPagination((current) =>
        current
          ? { ...current, total: Math.max(0, current.total - 1) }
          : current,
      );
      return true;
    } catch (deleteError) {
      setError(getErrorMessage(deleteError, "Unable to delete this account"));
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return {
    user,
    users,
    pagination,
    loading,
    error,
    fetchUserById,
    fetchAllUsers,
    createUser,
    updateUser,
    toggleUserActive,
    deleteUser,
    clearError,
  };
}
