// src/lib/auth.ts

import { UserRole } from "./types";

// In a real app, this would involve API calls, JWT handling, etc.
// For demonstration, we'll store role in a simple variable or localStorage
let currentUserRole: UserRole | null = null; // Default: no user logged in

// Function to simulate setting the role (e.g., after successful login)
export const setMockUserRole = (role: UserRole) => {
  currentUserRole = role;
  if (typeof window !== "undefined") {
    // Ensure localStorage is available
    localStorage.setItem("userRole", role);
  }
};

// Function to simulate clearing the role (e.g., after logout)
export const clearMockUserRole = () => {
  currentUserRole = null;
  if (typeof window !== "undefined") {
    localStorage.removeItem("userRole");
  }
};

export const loginUser = async (
  email: string,
  password: string,
  role: UserRole
) => {
  // Simulate API call
  return new Promise<{ success: boolean; error?: string; role?: UserRole }>(
    (resolve) => {
      setTimeout(() => {
        if (email === "test@example.com" && password === "password") {
          setMockUserRole(role);
          resolve({ success: true, role });
        } else {
          resolve({ success: false, error: "Invalid credentials" });
        }
      }, 500);
    }
  );
};

export const registerUser = async (formData: any) => {
  return new Promise<{ success: boolean; error?: string }>((resolve) => {
    setTimeout(() => {
      if (formData.email && formData.password) {
        // Simple validation
        resolve({ success: true, message: "Registration successful!" });
      } else {
        resolve({ success: false, error: "Missing registration data" });
      }
    }, 500);
  });
};

export const getCurrentUserRole = (): UserRole | null => {
  if (typeof window !== "undefined") {
    return (localStorage.getItem("userRole") as UserRole) || null;
  }
  return null; // For SSR, we might not have a role yet
};

export const logoutUser = () => {
  clearMockUserRole();
};
