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
import { useRouter } from "next/navigation";
import type { SimulatedAsset, SimulationState } from "./simulationEngine";
import {
  ACHIEVEMENTS,
  getEligibleAchievements,
  type AchievementId,
} from "./achievementSystem";
import {
  CAMPAIGN_MISSIONS,
  getCurrentJourneyMission,
  getCompletedMissions,
  getMissionXpReward,
  type MissionId,
} from "./missionCampaign";
import {
  getProgressCelebrations,
  type ProgressCelebration,
} from "./progressCelebrations";
import {
  getCapitalAllocationProgress,
  getRpgChallengeProgress,
  RPG_FIRST_ATTEMPT_IDS,
} from "./rpgProgress";
import { FINANCIAL_QUIZ_QUESTIONS } from "./financialQuiz";
import type { ClassroomSettings } from "./classroomTypes";
import { INVESTMENTS } from "../data/investments";
import {
  getOwnedStudentDraft,
  getStudentDraftStorageKey,
} from "./studentDraftStorage";

export interface ChallengeDraft {
  ownerId: string | null;
  name: string;
  avatarId: string;
  codename: string;
  xp: number;
  achievements: AchievementId[];
  analyzedInvestmentIds: string[];
  missionXpAwarded: MissionId[];
  villageQuestCompleted: boolean;
  rpgPortfolioInitialized: boolean;
  villageChallengeAnswers: string[];
  fixedIncomeQuestCompleted: boolean;
  fixedIncomeChallengeAnswers: string[];
  fixedIncomeAllocations: Record<string, string>;
  stockCityQuestCompleted: boolean;
  stockCityChallengeAnswers: string[];
  stockCityPurchaseJustification: string;
  stockCitySelectedInvestmentId: string;
  realEstateQuestCompleted: boolean;
  realEstateChallengeAnswers: string[];
  realEstatePurchaseJustification: string;
  realEstateSelectedInvestmentId: string;
  cryptoValleyQuestCompleted: boolean;
  cryptoValleyChallengeAnswers: string[];
  cryptoValleyJustification: string;
  cryptoValleySelectedInvestmentId: string;
  cryptoValleyShockHandled: boolean;
  crisisTerritoryQuestCompleted: boolean;
  crisisTerritoryChallengeAnswers: string[];
  crisisTerritoryDecision: string;
  crisisTerritoryJustification: string;
  investorTowerChallengeAnswers: string[];
  firstAttemptTrackingVersion: number;
  firstAttemptRecordedIds: string[];
  firstAttemptErrors: string[];
  firstAttemptHistoryIncomplete: boolean;
  capitalAllocationPeakCents: number;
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
  ownerId: null,
  name: "",
  avatarId: "bull",
  codename: "",
  xp: 0,
  achievements: [],
  analyzedInvestmentIds: [],
  missionXpAwarded: [],
  villageQuestCompleted: false,
  rpgPortfolioInitialized: false,
  villageChallengeAnswers: [],
  fixedIncomeQuestCompleted: false,
  fixedIncomeChallengeAnswers: [],
  fixedIncomeAllocations: {},
  stockCityQuestCompleted: false,
  stockCityChallengeAnswers: [],
  stockCityPurchaseJustification: "",
  stockCitySelectedInvestmentId: "",
  realEstateQuestCompleted: false,
  realEstateChallengeAnswers: [],
  realEstatePurchaseJustification: "",
  realEstateSelectedInvestmentId: "",
  cryptoValleyQuestCompleted: false,
  cryptoValleyChallengeAnswers: [],
  cryptoValleyJustification: "",
  cryptoValleySelectedInvestmentId: "",
  cryptoValleyShockHandled: false,
  crisisTerritoryQuestCompleted: false,
  crisisTerritoryChallengeAnswers: [],
  crisisTerritoryDecision: "",
  crisisTerritoryJustification: "",
  investorTowerChallengeAnswers: [],
  firstAttemptTrackingVersion: 1,
  firstAttemptRecordedIds: [],
  firstAttemptErrors: [],
  firstAttemptHistoryIncomplete: false,
  capitalAllocationPeakCents: 0,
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
const UNCLAIMED_DRAFT_STORAGE_KEY = `${CHALLENGE_DRAFT_STORAGE_KEY}:unclaimed`;

function addUntrackedCatalogAssets(state: SimulationState): SimulationState {
  const savedAllocations = state.initialAllocationsCents ?? {};
  const initialAllocationsCents = {
    ...savedAllocations,
    ...Object.fromEntries(
      INVESTMENTS.filter(
        (investment) =>
          !Object.prototype.hasOwnProperty.call(
            savedAllocations,
            investment.id,
          ),
      ).map((investment) => [investment.id, 0]),
    ),
  };
  const history = state.history.map((snapshot) => {
    const snapshotIds = new Set(
      snapshot.assets.map((asset) => asset.investmentId),
    );
    const missingAssets: SimulatedAsset[] = INVESTMENTS.filter(
      (investment) => !snapshotIds.has(investment.id),
    ).map((investment) => ({
      investmentId: investment.id,
      valueCents: 0,
      cumulativeIncomeCents: 0,
      cumulativeDividendCents: 0,
      units: 0,
      averageCostCents:
        ["Ações", "FIIs", "ETFs", "BDRs", "Criptomoedas"].includes(
          investment.subcategory,
        )
          ? Math.round(investment.price * 100)
          : 0,
      simulatedPriceCents: Math.round(investment.price * 100),
      costBasisCents: 0,
      additionalContributionsCents: 0,
      reinvestedIncomeCents: 0,
      withdrawalsCents: 0,
      marketState: "ACTIVE",
    }));
    return missingAssets.length > 0
      ? { ...snapshot, assets: [...snapshot.assets, ...missingAssets] }
      : snapshot;
  });
  return {
    ...state,
    initialAllocationsCents,
    history,
  };
}

function normalizeDraft(savedDraft: ChallengeDraft): ChallengeDraft {
  const normalized = { ...emptyDraft, ...savedDraft };
  const legacyRpgProgressExists = [
    savedDraft.villageChallengeAnswers,
    savedDraft.fixedIncomeChallengeAnswers,
    savedDraft.stockCityChallengeAnswers,
    savedDraft.realEstateChallengeAnswers,
    savedDraft.cryptoValleyChallengeAnswers,
    savedDraft.crisisTerritoryChallengeAnswers,
    savedDraft.investorTowerChallengeAnswers,
  ].some((answers) => Array.isArray(answers) && answers.length > 0) ||
    savedDraft.villageQuestCompleted ||
    savedDraft.fixedIncomeQuestCompleted ||
    savedDraft.stockCityQuestCompleted ||
    savedDraft.realEstateQuestCompleted ||
    savedDraft.cryptoValleyQuestCompleted ||
    savedDraft.cryptoValleyShockHandled ||
    savedDraft.crisisTerritoryQuestCompleted;
  normalized.firstAttemptTrackingVersion = 1;
  normalized.firstAttemptHistoryIncomplete =
    savedDraft.firstAttemptHistoryIncomplete === true ||
    (savedDraft.firstAttemptTrackingVersion !== 1 &&
      legacyRpgProgressExists);
  const validAttemptIds = new Set<string>(RPG_FIRST_ATTEMPT_IDS);
  normalized.firstAttemptRecordedIds = Array.isArray(
    savedDraft.firstAttemptRecordedIds,
  )
    ? [...new Set(
        savedDraft.firstAttemptRecordedIds.filter((id) =>
          validAttemptIds.has(id),
        ),
      )]
    : [];
  normalized.firstAttemptErrors = Array.isArray(savedDraft.firstAttemptErrors)
    ? [...new Set(
        savedDraft.firstAttemptErrors.filter((id) =>
          validAttemptIds.has(id),
        ),
      )]
    : [];
  normalized.capitalAllocationPeakCents =
    Number.isSafeInteger(savedDraft.capitalAllocationPeakCents) &&
    savedDraft.capitalAllocationPeakCents >= 0
      ? savedDraft.capitalAllocationPeakCents
      : 0;
  normalized.ownerId =
    typeof normalized.ownerId === "string" ? normalized.ownerId : null;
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
  normalized.analyzedInvestmentIds = Array.isArray(
    normalized.analyzedInvestmentIds,
  )
    ? normalized.analyzedInvestmentIds.filter(
        (id): id is string => typeof id === "string",
      )
    : [];
  normalized.missionXpAwarded = Array.isArray(normalized.missionXpAwarded)
    ? normalized.missionXpAwarded.filter(
        (id): id is MissionId =>
          CAMPAIGN_MISSIONS.some((mission) => mission.id === id),
      )
    : [];
  normalized.villageQuestCompleted =
    normalized.villageQuestCompleted === true;
  normalized.rpgPortfolioInitialized = normalized.rpgPortfolioInitialized === true;
  normalized.villageChallengeAnswers = Array.isArray(
    normalized.villageChallengeAnswers,
  )
    ? normalized.villageChallengeAnswers.filter(
        (id): id is string =>
          typeof id === "string" &&
          ["save-or-invest", "risk-return", "inflation"].includes(id),
      )
    : [];
  if (normalized.villageChallengeAnswers.length === 3) {
    normalized.villageQuestCompleted = true;
  }
  normalized.fixedIncomeQuestCompleted =
    normalized.fixedIncomeQuestCompleted === true;
  normalized.fixedIncomeChallengeAnswers = Array.isArray(
    normalized.fixedIncomeChallengeAnswers,
  )
    ? normalized.fixedIncomeChallengeAnswers.filter(
        (id): id is string =>
          typeof id === "string" &&
          ["interest", "compare", "liquidity", "allocation"].includes(id),
      )
    : [];
  normalized.fixedIncomeAllocations =
    normalized.fixedIncomeAllocations &&
    typeof normalized.fixedIncomeAllocations === "object" &&
    !Array.isArray(normalized.fixedIncomeAllocations)
      ? Object.fromEntries(
          Object.entries(normalized.fixedIncomeAllocations).filter(
            ([id, value]) =>
              ["cdb-nva-27", "lci-cer-30", "lca-sol-31"].includes(id) &&
              typeof value === "string",
          ),
        )
      : {};
  if (normalized.fixedIncomeChallengeAnswers.length === 4) {
    normalized.fixedIncomeQuestCompleted = true;
  }
  normalized.stockCityQuestCompleted =
    normalized.stockCityQuestCompleted === true;
  normalized.stockCityChallengeAnswers = Array.isArray(
    normalized.stockCityChallengeAnswers,
  )
    ? normalized.stockCityChallengeAnswers.filter(
        (id): id is string =>
          typeof id === "string" &&
          ["fundamentals", "indicators", "comparison", "purchase"].includes(id),
      )
    : [];
  normalized.stockCityPurchaseJustification =
    typeof normalized.stockCityPurchaseJustification === "string"
      ? normalized.stockCityPurchaseJustification.slice(0, 280)
      : "";
  normalized.stockCitySelectedInvestmentId =
    typeof normalized.stockCitySelectedInvestmentId === "string"
      ? normalized.stockCitySelectedInvestmentId
      : "";
  if (normalized.stockCityChallengeAnswers.length === 4) {
    normalized.stockCityQuestCompleted = true;
  }
  normalized.realEstateQuestCompleted =
    normalized.realEstateQuestCompleted === true;
  normalized.realEstateChallengeAnswers = Array.isArray(
    normalized.realEstateChallengeAnswers,
  )
    ? normalized.realEstateChallengeAnswers.filter(
        (id): id is string =>
          typeof id === "string" &&
          ["fii", "indicators", "vacancy", "purchase"].includes(id),
      )
    : [];
  normalized.realEstatePurchaseJustification =
    typeof normalized.realEstatePurchaseJustification === "string"
      ? normalized.realEstatePurchaseJustification.slice(0, 280)
      : "";
  normalized.realEstateSelectedInvestmentId =
    typeof normalized.realEstateSelectedInvestmentId === "string"
      ? normalized.realEstateSelectedInvestmentId
      : "";
  if (normalized.realEstateChallengeAnswers.length === 4) {
    normalized.realEstateQuestCompleted = true;
  }
  normalized.cryptoValleyQuestCompleted =
    normalized.cryptoValleyQuestCompleted === true;
  normalized.cryptoValleyChallengeAnswers = Array.isArray(
    normalized.cryptoValleyChallengeAnswers,
  )
    ? normalized.cryptoValleyChallengeAnswers.filter(
        (id): id is string =>
          typeof id === "string" &&
          ["blockchain", "volatility", "risks", "purchase"].includes(id),
      )
    : [];
  normalized.cryptoValleyJustification =
    typeof normalized.cryptoValleyJustification === "string"
      ? normalized.cryptoValleyJustification.slice(0, 280)
      : "";
  normalized.cryptoValleySelectedInvestmentId =
    typeof normalized.cryptoValleySelectedInvestmentId === "string"
      ? normalized.cryptoValleySelectedInvestmentId
      : "";
  normalized.cryptoValleyShockHandled =
    normalized.cryptoValleyShockHandled === true;
  if (
    normalized.cryptoValleyChallengeAnswers.length === 4 &&
    normalized.cryptoValleyShockHandled
  ) {
    normalized.cryptoValleyQuestCompleted = true;
  }
  normalized.crisisTerritoryQuestCompleted =
    normalized.crisisTerritoryQuestCompleted === true;
  normalized.crisisTerritoryChallengeAnswers = Array.isArray(
    normalized.crisisTerritoryChallengeAnswers,
  )
    ? normalized.crisisTerritoryChallengeAnswers.filter(
        (id): id is string =>
          typeof id === "string" &&
          ["drawdown", "macro", "decision", "rebalance"].includes(id),
      )
    : [];
  normalized.crisisTerritoryDecision =
    typeof normalized.crisisTerritoryDecision === "string"
      ? normalized.crisisTerritoryDecision
      : "";
  normalized.crisisTerritoryJustification =
    typeof normalized.crisisTerritoryJustification === "string"
      ? normalized.crisisTerritoryJustification.slice(0, 280)
      : "";
  if (normalized.crisisTerritoryChallengeAnswers.length === 4) {
    normalized.crisisTerritoryQuestCompleted = true;
  }
  normalized.investorTowerChallengeAnswers = Array.isArray(
    normalized.investorTowerChallengeAnswers,
  )
    ? [
        ...new Set(
          normalized.investorTowerChallengeAnswers.filter(
            (id): id is string =>
              typeof id === "string" &&
              [
                "diversification",
                "concentration",
                "crisis",
                "compound-interest",
                "long-term",
              ].includes(id),
          ),
        ),
      ]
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
  normalized.simulationState = addUntrackedCatalogAssets({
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
  });
  return normalized;
}

function awardProgressRewards(draft: ChallengeDraft): ChallengeDraft {
  const capitalProgress = getCapitalAllocationProgress(
    draft.simulationState,
    draft.capitalAllocationPeakCents,
  );
  const withCapitalProgress =
    capitalProgress.peakInvestedCents === draft.capitalAllocationPeakCents
      ? draft
      : {
          ...draft,
          capitalAllocationPeakCents: capitalProgress.peakInvestedCents,
        };
  const challengeProgress = getRpgChallengeProgress(withCapitalProgress);
  const newAchievements = getEligibleAchievements(
    withCapitalProgress.simulationState,
    {
      ...withCapitalProgress,
      perfectRpgRun: challengeProgress.perfectRun,
      capitalAllocationGoalReached: capitalProgress.goalReached,
    },
  ).filter((id) => !draft.achievements.includes(id));
  const withAchievements =
    newAchievements.length === 0
      ? withCapitalProgress
      : {
          ...withCapitalProgress,
          achievements: [...withCapitalProgress.achievements, ...newAchievements],
          xp: withCapitalProgress.xp + newAchievements.length * 50,
        };
  const completedMissions = getCompletedMissions({
    ...withAchievements,
    investorTowerChallengesCompleted:
      withAchievements.investorTowerChallengeAnswers.length === 5,
    capitalAllocationGoalReached: getCapitalAllocationProgress(
      withAchievements.simulationState,
      withAchievements.capitalAllocationPeakCents,
    ).goalReached,
  });
  const newMissions = completedMissions.filter(
    (id) => !withAchievements.missionXpAwarded.includes(id),
  );
  if (newMissions.length === 0) return withAchievements;
  const missionXp = newMissions.reduce((total, id) => {
    return (
      total +
      getMissionXpReward(id, withAchievements.achievements)
    );
  }, 0);
  return {
    ...withAchievements,
    missionXpAwarded: [
      ...withAchievements.missionXpAwarded,
      ...newMissions,
    ],
    xp: withAchievements.xp + missionXp,
  };
}

function ProgressCelebrationModal({
  celebration,
  onContinue,
  onDismiss,
}: {
  celebration: ProgressCelebration;
  onContinue: () => void;
  onDismiss: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#020812]/80 p-4 backdrop-blur-sm"
      onKeyDown={(event) => {
        if (event.key === "Escape") onDismiss();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="progress-celebration-title"
        aria-describedby="progress-celebration-description"
        className="unlock-pop relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl border border-amber-300/25 bg-[#0c1929] p-6 text-center shadow-2xl shadow-black/50 sm:p-8"
      >
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Fechar celebração"
          className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-lg border border-white/10 text-lg text-slate-400 hover:text-white"
        >
          ×
        </button>
        <p className="text-[10px] font-semibold tracking-[0.2em] text-amber-300">
          {celebration.type === "achievement"
            ? "NOVA MEDALHA"
            : celebration.type === "mission"
              ? "MISSÃO CONCLUÍDA"
              : "EVOLUÇÃO DE NÍVEL"}
        </p>
        <div
          aria-hidden="true"
          className="unlock-bounce mx-auto mt-5 flex size-28 items-center justify-center rounded-full border border-amber-200/30 bg-gradient-to-br from-amber-300/20 to-emerald-300/10 text-6xl shadow-[0_0_48px_rgba(251,191,36,0.16)]"
        >
          {celebration.icon}
        </div>
        <h2
          id="progress-celebration-title"
          className="mt-5 text-2xl font-bold text-white"
        >
          {celebration.title}
        </h2>
        <p
          id="progress-celebration-description"
          className="mt-2 text-sm leading-6 text-slate-300"
        >
          {celebration.description}
        </p>
        {celebration.missionTitle && (
          <p className="mt-3 text-xs text-sky-200">
            Missão concluída: {celebration.missionTitle}
          </p>
        )}
        {celebration.xp > 0 && (
          <p className="mt-5 inline-flex rounded-full border border-emerald-300/20 bg-emerald-300/[0.08] px-4 py-2 text-lg font-bold text-emerald-200">
            +{celebration.xp} XP
          </p>
        )}
        {celebration.type === "mission" && celebration.xp === 0 && (
          <p className="mt-4 text-xs text-slate-400">
            XP já contabilizado pela medalha relacionada.
          </p>
        )}
        {celebration.levelUpNames.length > 0 && (
          <div
            role="status"
            className="mt-4 rounded-xl border border-sky-300/20 bg-sky-300/[0.06] px-4 py-3"
          >
            <p className="text-[10px] font-semibold tracking-wide text-sky-200">
              SUBIU DE NÍVEL
            </p>
            <p className="mt-1 text-sm font-semibold text-white">
              {celebration.levelUpNames.join(" · ")}
            </p>
          </div>
        )}
        <button
          type="button"
          onClick={onContinue}
          className="mt-6 min-h-12 w-full rounded-xl bg-emerald-400 px-5 text-sm font-semibold text-[#07111f] transition hover:bg-emerald-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
        >
          Continuar jornada
        </button>
      </section>
    </div>
  );
}

const ChallengeDraftContext = createContext<{
  draft: ChallengeDraft;
  setDraft: Dispatch<SetStateAction<ChallengeDraft>>;
  resetDraft: () => void;
  isHydrated: boolean;
  activeOwnerId: string | null;
  activateStudentScope: (
    userId: string,
    classroomSettings: ClassroomSettings,
  ) => boolean;
  deactivateStudentScope: (userId: string) => void;
} | null>(null);

export function ChallengeDraftProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [draft, setDraftState] = useState(emptyDraft);
  const [isHydrated, setIsHydrated] = useState(false);
  const [activeOwnerId, setActiveOwnerId] = useState<string | null>(null);
  const [celebrations, setCelebrations] = useState<ProgressCelebration[]>([]);
  const previousRewardsRef = useRef<{
    ownerId: string | null;
    xp: number;
    missionIds: MissionId[];
    achievementIds: AchievementId[];
  } | null>(null);
  const setDraft: Dispatch<SetStateAction<ChallengeDraft>> = (action) => {
    setDraftState((current) =>
      awardProgressRewards(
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
            awardProgressRewards(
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
    if (!isHydrated) return;
    const previous = previousRewardsRef.current;
    if (!previous || previous.ownerId !== draft.ownerId) {
      if (previous && previous.ownerId !== draft.ownerId) {
        setCelebrations([]);
      }
      previousRewardsRef.current = {
        ownerId: draft.ownerId,
        xp: draft.xp,
        missionIds: draft.missionXpAwarded,
        achievementIds: draft.achievements,
      };
      return;
    }

    const newCelebrations = getProgressCelebrations(
      {
        ownerId: previous.ownerId,
        xp: previous.xp,
        missionXpAwarded: previous.missionIds,
        achievements: previous.achievementIds,
      },
      {
        ownerId: draft.ownerId,
        xp: draft.xp,
        missionXpAwarded: draft.missionXpAwarded,
        achievements: draft.achievements,
      },
    );
    if (newCelebrations.length > 0) {
      setCelebrations((current) => {
        const queuedIds = new Set(current.map((item) => item.id));
        return [
          ...current,
          ...newCelebrations.filter((item) => !queuedIds.has(item.id)),
        ];
      });
    }
    previousRewardsRef.current = {
      ownerId: draft.ownerId,
      xp: draft.xp,
      missionIds: draft.missionXpAwarded,
      achievementIds: draft.achievements,
    };
  }, [draft, isHydrated]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    window.localStorage.setItem(
      CHALLENGE_DRAFT_STORAGE_KEY,
      JSON.stringify(draft),
    );
    if (draft.ownerId) {
      window.localStorage.setItem(
        getStudentDraftStorageKey(draft.ownerId),
        JSON.stringify(draft),
      );
    }
  }, [draft]);

  function activateStudentScope(
    userId: string,
    classroomSettings: ClassroomSettings,
  ) {
    if (!hydratedRef.current) return false;
    if (
      activeOwnerId === userId &&
      draft.ownerId === userId &&
      draft.classroomSettings?.id === classroomSettings.id
    ) {
      return true;
    }

    try {
      if (draft.ownerId && draft.ownerId !== userId) {
        window.localStorage.setItem(
          getStudentDraftStorageKey(draft.ownerId),
          JSON.stringify(draft),
        );
      } else if (draft.ownerId === null) {
        window.localStorage.setItem(
          UNCLAIMED_DRAFT_STORAGE_KEY,
          JSON.stringify(draft),
        );
      }

      const saved = window.localStorage.getItem(
        getStudentDraftStorageKey(userId),
      );
      const restored = saved
        ? normalizeDraft(JSON.parse(saved) as ChallengeDraft)
        : null;
      const accountDraft = getOwnedStudentDraft(
        restored,
        userId,
        emptyDraft,
      );
      const scopedDraft = awardProgressRewards({
        ...accountDraft,
        ownerId: userId,
        classroomSettings,
        ...(!accountDraft.simulationState
          ? {
              capitalChoice: "outro",
              customCapital: (
                classroomSettings.initialCapitalCents / 100
              ).toFixed(2),
            }
          : {}),
      });

      window.localStorage.setItem(
        getStudentDraftStorageKey(userId),
        JSON.stringify(scopedDraft),
      );
      window.localStorage.setItem(
        CHALLENGE_DRAFT_STORAGE_KEY,
        JSON.stringify(scopedDraft),
      );
      setDraftState(scopedDraft);
      setActiveOwnerId(userId);
      return true;
    } catch {
      return false;
    }
  }

  function deactivateStudentScope(userId: string) {
    if (draft.ownerId !== userId) return;
    try {
      window.localStorage.setItem(
        getStudentDraftStorageKey(userId),
        JSON.stringify(draft),
      );
      window.localStorage.setItem(
        CHALLENGE_DRAFT_STORAGE_KEY,
        JSON.stringify(emptyDraft),
      );
    } finally {
      setDraftState(emptyDraft);
      setActiveOwnerId(null);
    }
  }

  function resetDraft() {
    setDraft((current) => {
      const classroomSettings = current.classroomSettings;
      return {
        ...emptyDraft,
        ownerId: current.ownerId,
        avatarId: current.avatarId,
        codename: current.codename,
        xp: current.xp,
        achievements: current.achievements,
        missionXpAwarded: current.missionXpAwarded,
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

  function continueJourney() {
    setCelebrations((current) => current.slice(1));
    if (celebrations.length > 1) return;
    const nextMission = getCurrentJourneyMission(draft);
    router.push(nextMission?.href ?? "/resultado");
  }

  return (
    <ChallengeDraftContext.Provider
      value={{
        draft,
        setDraft,
        resetDraft,
        isHydrated,
        activeOwnerId,
        activateStudentScope,
        deactivateStudentScope,
      }}
    >
      {children}
    {celebrations[0] && (
      <ProgressCelebrationModal
        celebration={celebrations[0]}
        onContinue={continueJourney}
        onDismiss={() => setCelebrations((current) => current.slice(1))}
      />
    )}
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
