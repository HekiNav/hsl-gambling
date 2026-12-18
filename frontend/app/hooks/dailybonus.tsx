"use client";

import { createContext, useContext, ReactNode, useEffect, useState, startTransition, useActionState } from "react";
import { useSession } from "./session";
import { claimDailyBonus, isDailyBonusClaimed } from "../actions/dailybonus";
import { useModal } from "./modal";
import { faBusSimple } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Button from "../components/button";
import { useBalance } from "./balance";
export interface DailyBonusData { claimed: boolean | null, setClaimed: (claimed: boolean) => void }
const DailyBonusContext = createContext<DailyBonusData | null>(null);

interface DailyBonusProviderProps {
  children: ReactNode;
}

export function DailyBonusProvider({ children }: DailyBonusProviderProps) {
  const [claimed, setClaimed] = useState<boolean | null>(null)

  const [state, action, isPending] = useActionState(claimDailyBonus, { claimed: false })

  const session = useSession()

  useEffect(() => {
    if (!session.isLoggedIn) return
    isDailyBonusClaimed().then(setClaimed)
  }, [])

  const { openModal, closeModal } = useModal()
  const { updateBalance } = useBalance()

  useEffect(() => {
    console.log(state.claimed, claimed)
    if (state.claimed && !claimed) {
      closeModal()
      setClaimed(state.claimed)
      updateBalance()
      return
    }

    if (claimed !== false) return
    openModal(<>
      <h1 className="text-2xl font-medium text-blue">Daily bonus</h1>
      <p className="my-4">Claim your daily bonus of <span className="text-blue">{500}</span><FontAwesomeIcon className="text-blue" size="sm" icon={faBusSimple}></FontAwesomeIcon></p>
      <p className="text-error">{state.error}</p>
      <Button loading={isPending} onClick={() => {
        startTransition(() => {
          action()
        })
      }}>Claim</Button>
    </>)
  }, [claimed, state, isPending])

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
