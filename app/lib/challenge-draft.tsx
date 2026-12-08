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
import {
  ACHIEVEMENTS,
  getEligibleAchievements,
  type AchievementId,
} from "./achievementSystem";
import { FINANCIAL_QUIZ_QUESTIONS } from "./financialQuiz";
import type { ClassroomSettings } from "./classroomTypes";

export interface ChallengeDraft {
  name: string;
  avatarId: string;
  codename: string;
  xp: number;
  achievements: AchievementId[];
  classroomSettings: ClassroomSettings | null;
  initialQuizAnswers: Record<string, string>;
  initialQuizScore: number | null;
  finalQuizAnswers: Record<string, string>;
  finalQuizScore: number | null;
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
  avatarId: "bull",
  codename: "",
  xp: 0,
  achievements: [],
  classroomSettings: null,
  initialQuizAnswers: {},
  initialQuizScore: null,
  finalQuizAnswers: {},
  finalQuizScore: null,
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
  const normalizeAnswers = (
    answers: Record<string, string> | null | undefined,
  ) => {
    const normalizedAnswers: Record<string, string> = {};
    for (const question of FINANCIAL_QUIZ_QUESTIONS) {
      const answer = answers?.[question.id];
      if (question.options.some((option) => option.id === answer) && answer) {
        normalizedAnswers[question.id] = answer;
      }
    }
    return normalizedAnswers;
  };
  const normalizeScore = (score: number | null | undefined) =>
    typeof score === "number" &&
    Number.isInteger(score) &&
    score >= 0 &&
    score <= 100
      ? score
      : null;
  normalized.avatarId = normalized.avatarId || emptyDraft.avatarId;
  normalized.codename = normalized.codename ?? emptyDraft.codename;
  normalized.xp =
    Number.isSafeInteger(normalized.xp) && normalized.xp >= 0
      ? normalized.xp
      : emptyDraft.xp;
  normalized.achievements = Array.isArray(normalized.achievements)
    ? normalized.achievements.filter((id): id is AchievementId =>
        ACHIEVEMENTS.some((achievement) => achievement.id === id),
      )
    : [];
  const classroomSettings = normalized.classroomSettings;
  normalized.classroomSettings =
      classroomSettings &&
      typeof classroomSettings.id === "string" &&
      typeof classroomSettings.name === "string" &&
      Number.isSafeInteger(classroomSettings.initialCapitalCents) &&
      classroomSettings.initialCapitalCents > 0 &&
      Number.isInteger(classroomSettings.durationYears) &&
      classroomSettings.durationYears >= 1 &&
      classroomSettings.durationYears <= 30 &&
      typeof classroomSettings.seed === "string" &&
      classroomSettings.seed.length >= 1 &&
      classroomSettings.seed.length <= 80
        ? classroomSettings
        : null;
  normalized.initialQuizAnswers = normalizeAnswers(
      normalized.initialQuizAnswers,
  );
  normalized.finalQuizAnswers = normalizeAnswers(normalized.finalQuizAnswers);
  normalized.initialQuizScore = normalizeScore(normalized.initialQuizScore);
  normalized.finalQuizScore = normalizeScore(normalized.finalQuizScore);
  if (!normalized.simulationState) return normalized;

  const state = normalized.simulationState;
  normalized.simulationState = {
    ...state,
    decisions: state.decisions ?? [],
    investorDecisions: state.investorDecisions ?? [],
    pendingEvent: state.pendingEvent ?? null,
    confirmedEvent: state.confirmedEvent ?? null,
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

function awardEligibleAchievements(draft: ChallengeDraft): ChallengeDraft {
  const newAchievements = getEligibleAchievements(
    draft.simulationState,
  ).filter((id) => !draft.achievements.includes(id));
  if (newAchievements.length === 0) return draft;
  return {
    ...draft,
    achievements: [...draft.achievements, ...newAchievements],
    xp: draft.xp + newAchievements.length * 50,
  };
}

const ChallengeDraftContext = createContext<{
  draft: ChallengeDraft;
  setDraft: Dispatch<SetStateAction<ChallengeDraft>>;
  resetDraft: () => void;
  isHydrated: boolean;
} | null>(null);

export function ChallengeDraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraftState] = useState(emptyDraft);
  const [isHydrated, setIsHydrated] = useState(false);
  const setDraft: Dispatch<SetStateAction<ChallengeDraft>> = (action) => {
    setDraftState((current) =>
      awardEligibleAchievements(
        typeof action === "function" ? action(current) : action,
      ),
    );
  };
  const hydratedRef = useRef(false);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(CHALLENGE_DRAFT_STORAGE_KEY);
        if (saved) {
          setDraftState(
            awardEligibleAchievements(
              normalizeDraft(JSON.parse(saved) as ChallengeDraft),
            ),
          );
        }
      } catch {
        window.localStorage.removeItem(CHALLENGE_DRAFT_STORAGE_KEY);
      }
      hydratedRef.current = true;
      setIsHydrated(true);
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

  function resetDraft() {
    setDraft((current) => {
      const classroomSettings = current.classroomSettings;
      return {
        ...emptyDraft,
        avatarId: current.avatarId,
        codename: current.codename,
        xp: current.xp,
        achievements: current.achievements,
        classroomSettings,
        ...(classroomSettings
          ? {
              capitalChoice: "outro",
              customCapital: (
                classroomSettings.initialCapitalCents / 100
              ).toFixed(2),
            }
          : {}),
      };
    });
  }

  return (
    <ChallengeDraftContext.Provider
      value={{ draft, setDraft, resetDraft, isHydrated }}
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
