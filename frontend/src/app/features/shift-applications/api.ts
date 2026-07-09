import { apiRequest } from "@/app/lib/api";

import type { ShiftApplicant, ShiftApplication } from "./types";

export function applyToShift(shiftId: number, workerUserId: number) {
  return apiRequest<ShiftApplication>(`/api/shift-applications/${shiftId}/worker/${workerUserId}`, {
    method: "POST",
  });
}

export function getWorkerShiftApplication(shiftId: number, workerUserId: number) {
  return apiRequest<ShiftApplication | null>(`/api/shift-applications/${shiftId}/worker/${workerUserId}`);
}

export function listShiftApplicants(shiftId: number, employerUserId: number) {
  return apiRequest<ShiftApplicant[]>(`/api/shift-applications/${shiftId}/employer/${employerUserId}`);
}

export function confirmShiftApplicant(shiftId: number, employerUserId: number, workerUserId: number) {
  return apiRequest<ShiftApplication>(`/api/shift-applications/${shiftId}/employer/${employerUserId}/worker/${workerUserId}/confirm`, {
    method: "POST",
  });
}

export function listConfirmedShiftApplicants(shiftId: number, employerUserId: number) {
  return apiRequest<ShiftApplicant[]>(`/api/shift-applications/${shiftId}/employer/${employerUserId}/confirmed`);
}