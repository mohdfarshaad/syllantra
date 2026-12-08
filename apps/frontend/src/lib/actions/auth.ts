"use server";

import { backendFetch, clearAuthCookies, toActionError } from "@/lib/server/backend";
import type { ActionResult } from "@/lib/actions/types";
import type {
  ChangePasswordInput,
  LoginInput,
  OnboardResult,
  OnboardTenantInput,
} from "@/lib/types/auth.types";
import type { User } from "@/lib/types/user.types";

export async function loginAction(
  input: LoginInput,
): Promise<ActionResult<User>> {
  try {
    const response = await backendFetch<{ user: User }>("/auth/login", {
      method: "POST",
      body: input,
    });

    return { ok: true, data: response.user };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

export async function getSessionAction(): Promise<ActionResult<User | null>> {
  try {
    const user = await backendFetch<User>("/auth/me");
    return { ok: true, data: user };
  } catch (error) {
    const actionError = toActionError(error);

    if (actionError.status === 401 || actionError.status === 403) {
      await clearAuthCookies();
      return { ok: true, data: null };
    }

    return { ok: false, error: actionError };
  }
}

export async function logoutAction(): Promise<ActionResult<null>> {
  try {
    await backendFetch<{ message: string }>("/auth/logout", {
      method: "POST",
    });
  } catch {
    // Clearing the local cookies is what matters; the backend token is
    // invalidated on a best-effort basis.
  } finally {
    await clearAuthCookies();
  }

  return { ok: true, data: null };
}

export async function onboardAction(
  input: OnboardTenantInput,
): Promise<ActionResult<OnboardResult>> {
  try {
    const response = await backendFetch<OnboardResult>("/auth/onboard", {
      method: "POST",
      body: input,
    });

    return { ok: true, data: response };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

export async function changePasswordAction(
  input: ChangePasswordInput,
): Promise<ActionResult<null>> {
  try {
    await backendFetch<{ message: string }>("/auth/password", {
      method: "POST",
      body: input,
    });

    return { ok: true, data: null };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}
