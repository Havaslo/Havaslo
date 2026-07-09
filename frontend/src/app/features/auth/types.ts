export type UserRole = "worker" | "employer";

export type AuthUser = {
  id: number;
  phone: string;
  roles: UserRole[];
  created_at: string;
  updated_at: string;
};

export type LoginResponse = {
  user: AuthUser;
  active_role: UserRole;
};

export type SessionState = {
  user: AuthUser;
  activeRole: UserRole;
};