"use client";

import { createContext, useContext, ReactNode, useEffect, useState } from "react";
import { getBalance } from "../lib/transaction";
import { useSession } from "./session";
export interface BalanceData { balance: number | null, updateBalance: () => {} }
const BalanceContext = createContext<BalanceData | null>(null);

interface BalanceProviderProps {
  children: ReactNode;
}

export function BalanceProvider({ children }: BalanceProviderProps) {
  const [balance, setBalance] = useState<number | null>(null)

  const session = useSession()

  useEffect(() => {
    if (!session.isLoggedIn) return () => {}
    getBalance().then(setBalance)
    let interval = setInterval(() => {
      getBalance().then(setBalance)
    }, 30000_000)
    return () => clearInterval(interval)
  })

  return (
    <BalanceContext.Provider value={{ balance, updateBalance: () => getBalance().then(setBalance) }}>
      {children}
    </BalanceContext.Provider>
  );
}

export function useBalance(): BalanceData {
  const context = useContext(BalanceContext);
  if (!context) {
    throw new Error("useBalance must be used within a BalanceProvider");
  }
  return context;
}
