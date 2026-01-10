import { OrganizationAPI } from "@/lib/api/organization";
import { Organization } from "@/lib/types/organization.type";
import { useCallback, useEffect, useState } from "react";

interface useOrganizationReturn {
  organization: Organization | null;
  organizations: Organization[] | null;
  loading: boolean;
  error: string | null;
  fetchOrganizationById: (id: string) => Promise<void>;
  fetchOrganizations: () => Promise<void>;
  createOrganization: (data: Organization) => Promise<Organization>;
  updateOrganization: (id: string, data: Organization) => Promise<boolean>;
  deleteOrganization: (id: string) => Promise<void>;
  clearError: () => void;
}

export function useOrganization(initialId?: string): useOrganizationReturn {
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [organizations, setOrganizations] = useState<Organization[] | null>(
    null
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrganizationById = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await OrganizationAPI.getById(id);

      if (response.ok) {
        const organizationData = await response.json();
        setOrganization(organizationData);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch organization"
      );
      setOrganization(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchOrganizations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await OrganizationAPI.getAll();

      if (response.ok) {
        const organizationsData = await response.json();
        console.log("Organizations Data", organizationsData);
        setOrganizations(organizationsData.organizations);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch all orgnizations"
      );
      setOrganizations(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const createOrganization = useCallback(
    async (data: Organization) => {
      setLoading(true);
      setError(null);

      try {
        const response = await OrganizationAPI.create(data);

        if (response.ok) {
          const newOrg = await response.json();

          console.log(newOrg);

          if (organizations) {
            setOrganizations([...organizations, newOrg]);
          }
          return newOrg;
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to create organization"
        );
        return null;
      } finally {
        setLoading(false);
      }
    },
    [organizations]
  );

  const updateOrganization = useCallback(
    async (id: string, data: Organization) => {
      setLoading(false);
      setError(null);

      try {
        const response = await OrganizationAPI.update(id, data);

        console.log(response);

        if (!response.ok) {
          throw new Error(`Failed to update organization: ${response.status}`);
        }

        const updated = await response.json();

        console.log("School Updated data", updated);

        setOrganization(updated);

        if (organizations) {
          setOrganizations(
            organizations.map((org) => (org.id === id ? updated : org))
          );
        }

        return true;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to update organization"
        );
        return false;
      } finally {
        setLoading(false);
      }
    },
    [organizations]
  );

  const deleteOrganization = useCallback(
    async (id: string) => {
      setLoading(true);
      setError(null);

      try {
        const response = await OrganizationAPI.delete(id);

        if (!response.ok) {
          throw new Error(`Failed to delete organization ${response.status}`);
        }

        setOrganization(null);

        if (organizations) {
          setOrganizations(organizations.filter((org) => org.id != id));
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to delete organization"
        );
      } finally {
        setLoading(false);
      }
    },
    [organizations]
  );

  const clearError = () => setError(null);

  useEffect(() => {
    if (initialId) {
      fetchOrganizationById(initialId);
    }
  }, [initialId, fetchOrganizationById]);

  return {
    organization,
    organizations,
    loading,
    error,
    fetchOrganizationById,
    fetchOrganizations,
    createOrganization,
    updateOrganization,
    deleteOrganization,
    clearError,
  };
}
