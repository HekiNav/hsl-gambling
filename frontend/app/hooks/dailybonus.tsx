"use client";

import { createContext, useContext, ReactNode, useEffect, useState } from "react";
import { useSession } from "./session";
import { isDailyBonusClaimed } from "../actions/dailybonus";
import { useModal } from "./modal";
export interface DailyBonusData { claimed: boolean | null, setClaimed: (claimed: boolean) => void }
const DailyBonusContext = createContext<DailyBonusData | null>(null);

interface DailyBonusProviderProps {
  children: ReactNode;
}

export function DailyBonusProvider({ children }: DailyBonusProviderProps) {
  const [claimed, setClaimed] = useState<boolean | null>(null)

  const session = useSession()

  useEffect(() => {
    if (!session.isLoggedIn) return
    isDailyBonusClaimed().then(setClaimed)
  }, [])

  const { openModal } = useModal()

  useEffect(() => {
    if (claimed !== false) return
    openModal(<>
      <h1>Daily bonus</h1>
    </>)
  }, [claimed])

  return (
    <DailyBonusContext.Provider value={{ claimed, setClaimed }}>
      {children}
    </DailyBonusContext.Provider>
  );
}

export function useDailyBonus(): DailyBonusData {
  const context = useContext(DailyBonusContext);
  if (!context) {
    throw new Error("useDailyBonus must be used within a DailyBonusProvider");
  }
  return context;
}
