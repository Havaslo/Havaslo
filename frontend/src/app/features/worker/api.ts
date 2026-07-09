import { apiRequest } from "@/app/lib/api";

import type { WorkerProfile, WorkerProfileInput } from "./types";

export function getWorkerProfile(userId: number) {
  return apiRequest<WorkerProfile>(`/api/worker/profile/${userId}`);
}

export function updateWorkerProfile(userId: number, data: WorkerProfileInput) {
  return apiRequest<WorkerProfile>(`/api/worker/profile/${userId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}