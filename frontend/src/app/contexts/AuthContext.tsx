import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

import { clearSession, readSession, writeSession } from "@/app/features/auth/session";
import type { SessionState, UserRole } from "@/app/features/auth/types";

type AuthContextValue = {
  session: SessionState | null;
  setSession: (session: SessionState) => void;
  switchRole: (role: UserRole) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSessionState] = useState<SessionState | null>(() => readSession());

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      setSession: (nextSession) => {
        setSessionState(nextSession);
        writeSession(nextSession);
      },
      switchRole: (role) => {
        if (!session || !session.user.roles.includes(role)) {
          return;
        }

        const nextSession = { ...session, activeRole: role };
        setSessionState(nextSession);
        writeSession(nextSession);
      },
      logout: () => {
        setSessionState(null);
        clearSession();
      },
    }),
    [session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}