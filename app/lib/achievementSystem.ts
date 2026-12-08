import { INVESTMENTS } from "../data/investments";
import type { SimulationState } from "./simulationEngine";
import { SIMULATION_PERIODS } from "./simulationEngine";

export const ACHIEVEMENTS = [
  {
    id: "rpg-platinum",
    title: "Platina",
    description: "Conclua todos os desafios do RPG acertando cada um na primeira tentativa.",
    icon: "💎",
  },
  {
    id: "resilient-commander",
    title: "Comandante Resiliente",
    description: "Conclua decisões fundamentadas no Território das Crises.",
    icon: "🛡️",
  },
  {
    id: "investlab-legend",
    title: "Lenda do InvestLab",
    description: "Conclua os desafios da Torre e o quiz final.",
    icon: "👑",
  },
  {
    id: "crypto-scout",
    title: "Explorador Cripto",
    description: "Conclua o treinamento de volatilidade e segurança do Vale Cripto.",
    icon: "💠",
  },
  {
    id: "first-portfolio",
    title: "Primeira Carteira",
    description: "Conclua sua primeira carteira e inicie a simulação.",
    icon: "🎖️",
  },
  {
    id: "diversification-master",
    title: "Mestre da Diversificação",
    description: "Invista em pelo menos 3 classes de ativos.",
    icon: "🌐",
  },
  {
    id: "steady-hands",
    title: "Mãos Firmes",
    description: "Mantenha a carteira sem vendas durante uma queda de 15% ou mais.",
    icon: "🛡️",
  },
  {
    id: "risk-guardian",
    title: "Guardião do Risco",
    description: "Mantenha a concentração de cada ativo em até 30%.",
    icon: "⚖️",
  },
  {
    id: "learned-from-mistake",
    title: "Errou e Aprendeu",
    description: "Registre uma decisão após um período com resultado negativo.",
    icon: "💡",
  },
  {
    id: "long-term-vision",
    title: "Visão de Longo Prazo",
    description: "Conclua os 10 anos da simulação.",
    icon: "🏆",
  },
] as const;

export type AchievementId = (typeof ACHIEVEMENTS)[number]["id"];

export function getEligibleAchievements(
  simulation: SimulationState | null,
  progress: {
    cryptoValleyQuestCompleted?: boolean;
    crisisTerritoryQuestCompleted?: boolean;
    investorTowerChallengeAnswers?: readonly string[];
    finalQuizScore?: number | null;
    perfectRpgRun?: boolean;
    capitalAllocationGoalReached?: boolean;
  } = {},
): AchievementId[] {
  const unlocked = new Set<AchievementId>(
    [
      ...(progress.perfectRpgRun ? ["rpg-platinum" as const] : []),
      ...(progress.cryptoValleyQuestCompleted ? ["crypto-scout" as const] : []),
      ...(progress.crisisTerritoryQuestCompleted
        ? ["resilient-commander" as const]
        : []),
      ...(progress.investorTowerChallengeAnswers?.length === 5 &&
      progress.finalQuizScore !== null &&
      progress.finalQuizScore !== undefined &&
      simulation?.currentPeriodIndex !== undefined &&
      simulation.currentPeriodIndex >= 6
        ? ["investlab-legend" as const]
        : []),
    ],
  );
  if (!simulation || simulation.history.length === 0) {
    return ACHIEVEMENTS.flatMap((achievement) =>
      unlocked.has(achievement.id) ? [achievement.id] : [],
    );
  }

  unlocked.add("first-portfolio");
  const initialSnapshot = simulation.history[0];
  const investedClasses = new Set(
    Object.entries(simulation.initialAllocationsCents)
      .filter(([, amountCents]) => amountCents > 0)
      .flatMap(([investmentId]) => {
        const investment = INVESTMENTS.find(
          (item) => item.id === investmentId,
        );
        return investment ? [investment.macroCategory] : [];
      }),
  );
  if (investedClasses.size >= 3) {
    unlocked.add("diversification-master");
  }

  let peakCents = 0;
  const decisions = simulation.investorDecisions ?? [];
  const maintainedDuringDrawdown = simulation.history.some((snapshot) => {
    peakCents = Math.max(peakCents, snapshot.portfolioValueCents);
    const drawdownPercent =
      peakCents > 0
        ? ((snapshot.portfolioValueCents - peakCents) / peakCents) * 100
        : 0;
    if (drawdownPercent > -15) return false;

    const decision = decisions.find(
      (item) =>
        item.periodIndex === snapshot.periodIndex ||
        item.event?.periodIndex === snapshot.periodIndex,
    );
    return decision
      ? !decision.trades.some((trade) => trade.type === "SELL")
      : false;
  });
  if (maintainedDuringDrawdown) unlocked.add("steady-hands");

  const keptConcentrationWithinLimit = simulation.history.every((snapshot) => {
    if (snapshot.portfolioValueCents <= 0) return false;
    return snapshot.assets.every(
      (asset) => asset.valueCents / snapshot.portfolioValueCents <= 0.3,
    );
  });
  if (
    initialSnapshot.assets.length > 0 &&
    keptConcentrationWithinLimit
  ) {
    unlocked.add("risk-guardian");
  }

  const reflectedAfterNegativeResult = decisions.some((reflection) => {
    if (!reflection.justification.trim()) return false;
    return decisions.some(
      (previousDecision) =>
        previousDecision.periodIndex < reflection.periodIndex &&
        simulation.history.some(
          (snapshot) =>
            snapshot.periodIndex > previousDecision.periodIndex &&
            snapshot.periodIndex <= reflection.periodIndex &&
            snapshot.variationPercent < 0,
        ),
    );
  });
  if (reflectedAfterNegativeResult) unlocked.add("learned-from-mistake");

  const finalPeriodIndex = SIMULATION_PERIODS.at(-1)?.index ?? 0;
  if (
    simulation.currentPeriodIndex >= finalPeriodIndex &&
    simulation.history.some(
      (snapshot) => snapshot.periodIndex >= finalPeriodIndex,
    )
  ) {
    unlocked.add("long-term-vision");
  }

  return ACHIEVEMENTS.flatMap((achievement) =>
    unlocked.has(achievement.id) ? [achievement.id] : [],
  );
}
