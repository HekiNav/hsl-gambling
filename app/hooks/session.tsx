"use client";

import { SessionData } from "@/app/lib/session";
import { createContext, useContext, ReactNode } from "react";

const SessionContext = createContext<SessionData | null>(null);

interface SessionProviderProps {
  session: SessionData;
  children: ReactNode;
}

export function SessionProvider({ session, children }: SessionProviderProps) {
  return (
    <SessionContext.Provider value={session}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession(): SessionData {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession must be used within a SessionProvider");
  }
  return context;
}
