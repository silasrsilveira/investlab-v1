import { ACHIEVEMENTS, type AchievementId } from "./achievementSystem";
import {
  getCompletedJourneyMissions,
  type MissionId,
} from "./missionCampaign";
import { getCapitalAllocationProgress } from "./rpgProgress";
import type { SimulationState } from "./simulationEngine";
import { INVESTMENTS } from "../data/investments";

export interface StudentProgressDecision {
  periodLabel: string;
  type: string;
  eventTitle: string;
  justification: string;
  assetCodes: string[];
}

export interface StudentProgressSummary {
  xp: number;
  achievementIds: AchievementId[];
  completedMissionIds: MissionId[];
  initialQuizScore: number | null;
  finalQuizScore: number | null;
  initialCapitalCents: number;
  portfolioValueCents: number;
  returnPercent: number;
  diversificationClasses: number;
  maxConcentrationPercent: number;
  maxDrawdownPercent: number;
  decisions: StudentProgressDecision[];
}

interface StudentProgressInput {
  name: string;
  avatarId: string;
  xp: number;
  achievements: readonly string[];
  initialQuizScore: number | null;
  finalQuizScore: number | null;
  analyzedInvestmentIds: string[];
  simulationState: SimulationState | null;
  capitalAllocationPeakCents?: number;
  villageQuestCompleted?: boolean;
  fixedIncomeQuestCompleted?: boolean;
  stockCityQuestCompleted?: boolean;
  realEstateQuestCompleted?: boolean;
  cryptoValleyQuestCompleted?: boolean;
  crisisTerritoryQuestCompleted?: boolean;
  investorTowerChallengeAnswers?: readonly string[];
  missionXpAwarded?: readonly MissionId[];
}

export function buildStudentProgressSummary(
  input: StudentProgressInput,
): StudentProgressSummary {
  const simulation = input.simulationState;
  const capitalProgress = getCapitalAllocationProgress(
    simulation,
    input.capitalAllocationPeakCents,
  );
  const latest = simulation?.history.at(-1);
  const initialCapitalCents = simulation?.initialCapitalCents ?? 0;
  const portfolioValueCents = latest?.portfolioValueCents ?? 0;
  const returnPercent =
    initialCapitalCents > 0
      ? ((portfolioValueCents - initialCapitalCents) / initialCapitalCents) *
        100
      : 0;

  const activeClasses = new Set(
    (latest?.assets ?? []).flatMap((asset) => {
      if (asset.valueCents <= 0) return [];
      const investment = INVESTMENTS.find(
        (item) => item.id === asset.investmentId,
      );
      return investment ? [investment.macroCategory] : [];
    }),
  );

  let peakCents = 0;
  let maxDrawdownPercent = 0;
  for (const period of simulation?.history ?? []) {
    peakCents = Math.max(peakCents, period.portfolioValueCents);
    if (peakCents > 0) {
      maxDrawdownPercent = Math.max(
        maxDrawdownPercent,
        ((peakCents - period.portfolioValueCents) / peakCents) * 100,
      );
    }
  }

  const completedMissionIds = getCompletedJourneyMissions({
    name: input.name,
    avatarId: input.avatarId,
    initialQuizScore: input.initialQuizScore,
    analyzedInvestmentIds: input.analyzedInvestmentIds,
    simulationState: simulation
      ? {
          currentPeriodIndex: simulation.currentPeriodIndex,
          history: simulation.history,
          investorDecisions: simulation.investorDecisions,
        }
      : null,
    finalQuizScore: input.finalQuizScore,
    capitalAllocationGoalReached: capitalProgress.goalReached,
    villageQuestCompleted: input.villageQuestCompleted,
    fixedIncomeQuestCompleted: input.fixedIncomeQuestCompleted,
    stockCityQuestCompleted: input.stockCityQuestCompleted,
    realEstateQuestCompleted: input.realEstateQuestCompleted,
    cryptoValleyQuestCompleted: input.cryptoValleyQuestCompleted,
    crisisTerritoryQuestCompleted: input.crisisTerritoryQuestCompleted,
    investorTowerChallengesCompleted:
      input.investorTowerChallengeAnswers?.length === 5,
    missionXpAwarded: input.missionXpAwarded,
  });

  return {
    xp: Math.max(0, Math.floor(input.xp)),
    achievementIds: ACHIEVEMENTS.flatMap((achievement) =>
      input.achievements.includes(achievement.id) ? [achievement.id] : [],
    ),
    completedMissionIds,
    initialQuizScore: input.initialQuizScore,
    finalQuizScore: input.finalQuizScore,
    initialCapitalCents,
    portfolioValueCents,
    returnPercent: Number.isFinite(returnPercent) ? returnPercent : 0,
    diversificationClasses: activeClasses.size,
    maxConcentrationPercent:
      portfolioValueCents > 0 && latest
        ? Math.max(
            0,
            ...latest.assets.map(
              (asset) => (asset.valueCents / portfolioValueCents) * 100,
            ),
          )
        : 0,
    maxDrawdownPercent,
    decisions: (simulation?.investorDecisions ?? []).map((decision) => ({
      periodLabel: decision.periodLabel.slice(0, 40),
      type: decision.type.slice(0, 20),
      eventTitle: (decision.eventTitle ?? "").slice(0, 120),
      justification: decision.justification.slice(0, 280),
      assetCodes: decision.trades
        .map((trade) => trade.code.slice(0, 16))
        .slice(0, 20),
    })).slice(0, 100),
  };
}

export function isStudentProgressSummary(
  value: unknown,
): value is StudentProgressSummary {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const summary = value as Record<string, unknown>;
  const boundedInteger = (item: unknown, maximum: number) =>
    Number.isInteger(item) && Number(item) >= 0 && Number(item) <= maximum;
  const boundedNumber = (item: unknown, minimum: number, maximum: number) =>
    typeof item === "number" &&
    Number.isFinite(item) &&
    item >= minimum &&
    item <= maximum;

  return (
    boundedInteger(summary.xp, 1_000_000_000) &&
    Array.isArray(summary.achievementIds) &&
    summary.achievementIds.length <= ACHIEVEMENTS.length &&
    summary.achievementIds.every((id) =>
      ACHIEVEMENTS.some((achievement) => achievement.id === id),
    ) &&
    Array.isArray(summary.completedMissionIds) &&
    summary.completedMissionIds.length <= 9 &&
    summary.completedMissionIds.every((id) =>
      typeof id === "string" &&
      [
        "identity",
        "initial-quiz",
        "market-analysis",
        "first-portfolio",
        "first-market-day",
        "economic-crisis",
        "wealth-management",
        "final-simulation",
        "final-quiz",
      ].includes(id),
    ) &&
    (summary.initialQuizScore === null ||
      boundedInteger(summary.initialQuizScore, 100)) &&
    (summary.finalQuizScore === null ||
      boundedInteger(summary.finalQuizScore, 100)) &&
    boundedInteger(summary.initialCapitalCents, 1_000_000_000_000) &&
    boundedInteger(summary.portfolioValueCents, 1_000_000_000_000) &&
    boundedNumber(summary.returnPercent, -100, 10_000) &&
    boundedInteger(summary.diversificationClasses, 3) &&
    boundedNumber(summary.maxConcentrationPercent, 0, 100) &&
    boundedNumber(summary.maxDrawdownPercent, 0, 100) &&
    Array.isArray(summary.decisions) &&
    summary.decisions.length <= 100 &&
    summary.decisions.every((decision) => {
      if (!decision || typeof decision !== "object" || Array.isArray(decision)) {
        return false;
      }
      const item = decision as Record<string, unknown>;
      return (
        typeof item.periodLabel === "string" &&
        item.periodLabel.length <= 40 &&
        typeof item.type === "string" &&
        item.type.length <= 20 &&
        typeof item.eventTitle === "string" &&
        item.eventTitle.length <= 120 &&
        typeof item.justification === "string" &&
        item.justification.length <= 280 &&
        Array.isArray(item.assetCodes) &&
        item.assetCodes.length <= 20 &&
        item.assetCodes.every(
          (code) => typeof code === "string" && code.length <= 16,
        )
      );
    })
  );
}

export function getRiskAdjustedReturn(summary: StudentProgressSummary): number {
  return summary.returnPercent / Math.max(summary.maxDrawdownPercent, 1);
}
