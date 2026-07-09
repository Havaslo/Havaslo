import { apiRequest } from "@/app/lib/api";

import type { EmployerLocation, EmployerLocationInput, EmployerProfile, EmployerProfileInput } from "./types";

export function getEmployerProfile(userId: number) {
  return apiRequest<EmployerProfile>(`/api/employer/profile/${userId}`);
}

export function updateEmployerProfile(userId: number, data: EmployerProfileInput) {
  return apiRequest<EmployerProfile>(`/api/employer/profile/${userId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function createEmployerLocation(userId: number, data: EmployerLocationInput) {
  return apiRequest<EmployerLocation>(`/api/employer/profile/${userId}/locations`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateEmployerLocation(userId: number, locationId: number, data: EmployerLocationInput) {
  return apiRequest<EmployerLocation>(`/api/employer/profile/${userId}/locations/${locationId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}