import type { EmployerProfile } from "./types";

const STORAGE_KEY = "gigoEmployerProfile";

export function readCachedEmployerProfile(userId: number): EmployerProfile | null {
  const raw = localStorage.getItem(`${STORAGE_KEY}:${userId}`);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as EmployerProfile;
  } catch {
    localStorage.removeItem(`${STORAGE_KEY}:${userId}`);
    return null;
  }
}

export function writeCachedEmployerProfile(profile: EmployerProfile) {
  localStorage.setItem(`${STORAGE_KEY}:${profile.user_id}`, JSON.stringify(profile));
}