import { apiRequest } from "@/app/lib/api";

import type { Shift, ShiftInput } from "./types";

export function listEmployerShifts(userId: number) {
  return apiRequest<Shift[]>(`/api/shifts/employer/${userId}`);
}

export function getEmployerShift(userId: number, shiftId: number) {
  return apiRequest<Shift>(`/api/shifts/employer/${userId}/${shiftId}`);
}

export function createEmployerShift(userId: number, data: ShiftInput) {
  return apiRequest<Shift>(`/api/shifts/employer/${userId}`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateEmployerShift(userId: number, shiftId: number, data: ShiftInput) {
  return apiRequest<Shift>(`/api/shifts/employer/${userId}/${shiftId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteEmployerShift(userId: number, shiftId: number) {
  return apiRequest<void>(`/api/shifts/employer/${userId}/${shiftId}`, {
    method: "DELETE",
  });
}

export function listPublicShifts() {
  return apiRequest<Shift[]>("/api/shifts/public");
}