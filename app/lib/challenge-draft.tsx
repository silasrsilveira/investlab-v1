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

function normalizeDraft(savedDraft: ChallengeDraft): ChallengeDraft {
  const normalized = { ...emptyDraft, ...savedDraft };
  if (!normalized.simulationState) return normalized;

  const state = normalized.simulationState;
  normalized.simulationState = {
    ...state,
    decisions: state.decisions ?? [],
    investorDecisions: state.investorDecisions ?? [],
    pendingEvent: state.pendingEvent ?? null,
    transactionLockedPeriodIndex:
      state.transactionLockedPeriodIndex ?? null,
    lastEvent: state.lastEvent ?? null,
    history: state.history.map((snapshot) => ({
      ...snapshot,
      availableIncomeCents: snapshot.availableIncomeCents ?? 0,
      incomeOrigins: snapshot.incomeOrigins ?? [],
      assets: snapshot.assets.map((asset) => ({
        ...asset,
        units: asset.units ?? 0,
        averageCostCents: asset.averageCostCents ?? 0,
        simulatedPriceCents: asset.simulatedPriceCents ?? 1,
        costBasisCents: asset.costBasisCents ?? asset.valueCents,
        additionalContributionsCents:
          asset.additionalContributionsCents ?? 0,
        reinvestedIncomeCents: asset.reinvestedIncomeCents ?? 0,
        withdrawalsCents: asset.withdrawalsCents ?? 0,
        marketState: asset.marketState ?? "ACTIVE",
      })),
    })),
  };
  return normalized;
}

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
          setDraft(normalizeDraft(JSON.parse(saved) as ChallengeDraft));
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
