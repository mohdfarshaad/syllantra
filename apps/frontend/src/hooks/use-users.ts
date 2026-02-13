import { UsersAPI } from "@/lib/api/users";
import { User } from "@/lib/types/user.types";
import { useCallback, useState } from "react";

interface UseUsersReturn {
  user: User | null;
  users: UsersResponse | null;
  loading: boolean;
  error: string | null;
  fetchUserById: (id: string) => Promise<void>;
  fetchAllUsers: () => Promise<void>;
  createUser: (data: User) => Promise<void>;
  updateUser: (id: string, data: User) => Promise<boolean>;
  deleteUser: (id: string) => Promise<boolean>;
  clearError: () => void;
}

interface UsersResponse {
  users: User[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export function useUsers(): UseUsersReturn {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<UsersResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUserById = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await UsersAPI.getById(id);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP ${response.status}`);
      }

      const userData = await response.json();
      setUser(userData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch user");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAllUsers = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await UsersAPI.getAll();

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP ${response.status}`);
      }

      const usersData = await response.json();
      setUsers(usersData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch users");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const createUser = useCallback(async (data: User) => {
    setLoading(true);
    setError(null);

    try {
      const response = await UsersAPI.create(data);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP ${response.status}`);
      }

      const newUser = await response.json();

      setUsers((prev) =>
        prev ? { ...prev, users: [...prev.users, newUser] } : null
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create user");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateUser = useCallback(async (id: string, data: User) => {
    setLoading(true);
    setError(null);

    try {
      const response = await UsersAPI.update(id, data);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP ${response.status}`);
      }

      const updatedUser = await response.json();

      // Update users list using functional update
      setUsers((prev) =>
        prev
          ? {
              ...prev,
              users: prev.users?.map((u) => (u.id == id ? updatedUser : u)),
            }
          : null
      );

      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update user");
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteUser = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await UsersAPI.delete(id);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP ${response.status}`);
      }

      // Update users list using functional update
      setUsers((prev) =>
        prev
          ? {
              ...prev,
              users: prev.users?.filter((u) => u.id !== id),
            }
          : null
      );

      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete user");
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = () => setError(null);

  return {
    user,
    users,
    loading,
    error,
    fetchUserById,
    fetchAllUsers,
    createUser,
    updateUser,
    deleteUser,
    clearError,
  };
}
