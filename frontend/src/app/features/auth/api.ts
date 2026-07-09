import { apiRequest } from "@/app/lib/api";

import type { LoginResponse, UserRole } from "./types";

export function loginWithPhone(phone: string, role: UserRole) {
  return apiRequest<LoginResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ phone, role }),
  });
}