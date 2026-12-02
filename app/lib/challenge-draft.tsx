"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import type { SimulationState } from "./simulationEngine";

export interface ChallengeDraft {
  name: string;
  capitalChoice: string;
  customCapital: string;
  profile: string;
  objective: string;
  horizon: string;
  selectedInvestmentIds: string[];
  investmentAllocations: Record<string, string>;
  simulationState: SimulationState | null;
}

const emptyDraft: ChallengeDraft = {
  name: "",
  capitalChoice: "",
  customCapital: "",
  profile: "",
  objective: "",
  horizon: "",
  selectedInvestmentIds: [],
  investmentAllocations: {},
  simulationState: null,
};

const CHALLENGE_DRAFT_STORAGE_KEY = "investlab-challenge-draft";

const ChallengeDraftContext = createContext<{
  draft: ChallengeDraft;
  setDraft: Dispatch<SetStateAction<ChallengeDraft>>;
  resetDraft: () => void;
} | null>(null);

export function ChallengeDraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState(emptyDraft);
  const hydratedRef = useRef(false);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(CHALLENGE_DRAFT_STORAGE_KEY);
        if (saved) {
          setDraft(JSON.parse(saved) as ChallengeDraft);
        }
      } catch {
        window.localStorage.removeItem(CHALLENGE_DRAFT_STORAGE_KEY);
      }
      hydratedRef.current = true;
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    window.localStorage.setItem(
      CHALLENGE_DRAFT_STORAGE_KEY,
      JSON.stringify(draft),
    );
  }, [draft]);

  return (
    <ChallengeDraftContext.Provider
      value={{ draft, setDraft, resetDraft: () => setDraft(emptyDraft) }}
    >
      {children}
    </ChallengeDraftContext.Provider>
  );
}

export function useChallengeDraft() {
  const context = useContext(ChallengeDraftContext);
  if (!context) {
    throw new Error(
      "useChallengeDraft must be used within a ChallengeDraftProvider",
    );
  }
  return context;
}
