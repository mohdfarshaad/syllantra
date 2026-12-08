"use server";

import { backendFetch, toActionError } from "@/lib/server/backend";
import type { ActionResult } from "@/lib/actions/types";
import type {
  CreateOrganizationInput,
  Organization,
  OrganizationOverview,
  OrganizationQuery,
  OrganizationsResponse,
  OrganizationStats,
  PlatformStats,
  UpdateOrganizationInput,
} from "@/lib/types/organization.type";

function buildQuery(query: OrganizationQuery): string {
  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, String(value));
    }
  }

  const serialized = search.toString();
  return serialized ? `?${serialized}` : "";
}

export async function listOrganizationsAction(
  query: OrganizationQuery = {},
): Promise<ActionResult<OrganizationsResponse>> {
  try {
    const data = await backendFetch<OrganizationsResponse>(
      `/organizations${buildQuery(query)}`,
    );
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

export async function getOrganizationAction(
  id: string,
): Promise<ActionResult<Organization>> {
  try {
    const data = await backendFetch<Organization>(`/organizations/${id}`);
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

export async function getCurrentOrganizationAction(): Promise<
  ActionResult<Organization>
> {
  try {
    const data = await backendFetch<Organization>("/organizations/current");
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

export async function getOrganizationStatsAction(): Promise<
  ActionResult<OrganizationStats>
> {
  try {
    const data = await backendFetch<OrganizationStats>("/organizations/stats");
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

export async function getPlatformStatsAction(): Promise<
  ActionResult<PlatformStats>
> {
  try {
    const data = await backendFetch<PlatformStats>(
      "/organizations/platform/stats",
    );
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

export async function getOrganizationsOverviewAction(): Promise<
  ActionResult<OrganizationOverview[]>
> {
  try {
    const data = await backendFetch<OrganizationOverview[]>(
      "/organizations/platform/overview",
    );
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

export async function createOrganizationAction(
  input: CreateOrganizationInput,
): Promise<ActionResult<Organization>> {
  try {
    const data = await backendFetch<Organization>("/organizations", {
      method: "POST",
      body: input,
    });
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

export async function updateOrganizationAction(
  id: string,
  input: UpdateOrganizationInput,
): Promise<ActionResult<Organization>> {
  try {
    const data = await backendFetch<Organization>(`/organizations/${id}`, {
      method: "PUT",
      body: input,
    });
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

export async function updateCurrentOrganizationAction(
  input: UpdateOrganizationInput,
): Promise<ActionResult<Organization>> {
  try {
    const data = await backendFetch<Organization>("/organizations/current", {
      method: "PUT",
      body: input,
    });
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

export async function deleteOrganizationAction(
  id: string,
): Promise<ActionResult<null>> {
  try {
    await backendFetch<{ message: string }>(`/organizations/${id}`, {
      method: "DELETE",
    });
    return { ok: true, data: null };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

export async function approveOrganizationAction(
  id: string,
): Promise<ActionResult<Organization>> {
  try {
    const data = await backendFetch<Organization>(
      `/organizations/${id}/approve`,
      { method: "POST" },
    );
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

export async function rejectOrganizationAction(
  id: string,
  reviewNote?: string,
): Promise<ActionResult<Organization>> {
  try {
    const data = await backendFetch<Organization>(
      `/organizations/${id}/reject`,
      { method: "POST", body: { reviewNote } },
    );
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}
