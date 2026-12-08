"use client";

import { useAuth } from "@/app/providers/AuthProvider";
import { ClassDivisionsAPI } from "@/lib/api/class-divisions";
import { getErrorMessage } from "@/lib/api/http";
import { OrganizationAPI } from "@/lib/api/organization";
import { SubjectsAPI } from "@/lib/api/subjects";
import { UsersAPI } from "@/lib/api/users";
import type {
  ClassDivision,
  Subject,
} from "@/lib/types/academic.types";
import type {
  Organization,
  OrganizationStats,
} from "@/lib/types/organization.type";
import type { User } from "@/lib/types/user.types";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";

interface OrgDataContextValue {
  organization: Organization | null;
  stats: OrganizationStats | null;
  classDivisions: ClassDivision[];
  subjects: Subject[];
  teachers: User[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const OrgDataContext = createContext<OrgDataContextValue | null>(null);

export function OrgDataProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();

  const [organization, setOrganization] = useState<Organization | null>(null);
  const [stats, setStats] = useState<OrganizationStats | null>(null);
  const [classDivisions, setClassDivisions] = useState<ClassDivision[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [teachers, setTeachers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isOrganizationUser = Boolean(user) && user?.role !== "SUPER_ADMIN";
  const canViewTeachers = user?.role === "ORG_ADMIN";

  const refresh = useCallback(async () => {
    if (!isOrganizationUser) {
      setOrganization(null);
      setStats(null);
      setClassDivisions([]);
      setSubjects([]);
      setTeachers([]);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const [organizationData, statsData, classDivisionData, subjectData] =
        await Promise.all([
          OrganizationAPI.getCurrent(),
          OrganizationAPI.getStats(),
          ClassDivisionsAPI.getAll({ page: 1, limit: 200 }),
          SubjectsAPI.getAll({ page: 1, limit: 200 }),
        ]);

      setOrganization(organizationData);
      setStats(statsData);
      setClassDivisions(classDivisionData.classDivisions);
      setSubjects(subjectData.subjects);

      // `GET /users` is restricted to administrators, so teachers skip it.
      if (canViewTeachers) {
        const teacherData = await UsersAPI.getAll({
          page: 1,
          limit: 100,
          role: "TEACHER",
        });
        setTeachers(teacherData.users);
      } else {
        setTeachers([]);
      }
    } catch (loadError) {
      setError(getErrorMessage(loadError, "Unable to load institution data"));
    } finally {
      setLoading(false);
    }
  }, [isOrganizationUser, canViewTeachers]);

  useEffect(() => {
    if (authLoading) return;
    void refresh();
  }, [authLoading, refresh]);

  const value = useMemo<OrgDataContextValue>(
    () => ({
      organization,
      stats,
      classDivisions,
      subjects,
      teachers,
      loading,
      error,
      refresh,
    }),
    [
      organization,
      stats,
      classDivisions,
      subjects,
      teachers,
      loading,
      error,
      refresh,
    ],
  );

  return (
    <OrgDataContext.Provider value={value}>{children}</OrgDataContext.Provider>
  );
}

export function useOrgData(): OrgDataContextValue {
  const context = useContext(OrgDataContext);

  if (!context) {
    throw new Error("useOrgData must be used inside an OrgDataProvider");
  }

  return context;
}
