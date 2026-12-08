export const MISSION_XP = 50;

export type MissionId =
  | "identity"
  | "initial-quiz"
  | "market-analysis"
  | "first-portfolio"
  | "first-market-day"
  | "economic-crisis"
  | "wealth-management"
  | "final-simulation"
  | "final-quiz";

interface CampaignMission {
  id: MissionId;
  title: string;
  objective: string;
  href: string;
  icon: string;
  relatedAchievement?:
    | "first-portfolio"
    | "long-term-vision"
    | "crypto-scout"
    | "resilient-commander"
    | "investlab-legend";
}

export interface JourneyRegion {
  id: string;
  title: string;
  icon: string;
  description: string;
  missionIds: readonly MissionId[];
  position: { x: number; y: number };
  tone: string;
}

export const CAMPAIGN_MISSIONS: readonly CampaignMission[] = [
  {
    id: "identity",
    title: "Vila do Investidor",
    objective: "Conclua os três ensinamentos básicos do Mestre Capital.",
    href: "/vila-investidor",
    icon: "🏡",
  },
  {
    id: "initial-quiz",
    title: "Fortaleza da Renda Fixa",
    objective: "Complete os quatro desafios do Guardião dos Juros.",
    href: "/fortaleza-renda-fixa",
    icon: "🏰",
  },
  {
    id: "market-analysis",
    title: "Cidade da Bolsa",
    objective: "Analise empresas e justifique uma compra na Cidade da Bolsa.",
    href: "/cidade-bolsa",
    icon: "🏙️",
  },
  {
    id: "first-portfolio",
    title: "Primeira Carteira",
    objective: "Informe os valores iniciais e inicie a simulação.",
    href: "/mercado",
    icon: "💼",
    relatedAchievement: "first-portfolio",
  },
  {
    id: "first-market-day",
    title: "Distrito Imobiliário",
    objective: "Analise fundos imobiliários e justifique uma compra.",
    href: "/distrito-imobiliario",
    icon: "🏘️",
  },
  {
    id: "economic-crisis",
    title: "Território das Crises",
    objective: "Administre riscos e justifique decisões diante de uma crise.",
    href: "/territorio-crises",
    icon: "🌩️",
    relatedAchievement: "resilient-commander",
  },
  {
    id: "wealth-management",
    title: "Vale Cripto",
    objective: "Domine volatilidade, segurança e decisões do Vale Cripto.",
    href: "/vale-cripto",
    icon: "💠",
    relatedAchievement: "crypto-scout",
  },
  {
    id: "final-simulation",
    title: "Simulação Final",
    objective: "Conclua os desafios da Torre e a simulação de 10 anos.",
    href: "/torre-investidor",
    icon: "🏁",
    relatedAchievement: "long-term-vision",
  },
  {
    id: "final-quiz",
    title: "Quiz Final",
    objective: "Conclua os desafios da Torre e o quiz final.",
    href: "/torre-investidor",
    icon: "🎓",
    relatedAchievement: "investlab-legend",
  },
] as const;

export const JOURNEY_REGIONS: readonly JourneyRegion[] = [
  {
    id: "investor-village",
    title: "Vila do Investidor",
    icon: "🏡",
    description: "Construa sua identidade e descubra seu ponto de partida.",
    missionIds: ["identity"],
    position: { x: 12, y: 78 },
    tone: "from-emerald-300/20 to-teal-300/5",
  },
  {
    id: "fixed-income-fortress",
    title: "Fortaleza da Renda Fixa",
    icon: "🏰",
    description: "Explore o mercado e aprenda a avaliar cada oportunidade.",
    missionIds: ["initial-quiz"],
    position: { x: 28, y: 52 },
    tone: "from-sky-300/20 to-blue-300/5",
  },
  {
    id: "stock-market-city",
    title: "Cidade da Bolsa",
    icon: "🏙️",
    description: "Transforme sua análise na primeira carteira da jornada.",
    missionIds: ["market-analysis", "first-portfolio"],
    position: { x: 43, y: 72 },
    tone: "from-violet-300/20 to-sky-300/5",
  },
  {
    id: "real-estate-district",
    title: "Distrito Imobiliário",
    icon: "🏘️",
    description: "Tome decisões e acompanhe seu primeiro pregão.",
    missionIds: ["first-market-day"],
    position: { x: 57, y: 45 },
    tone: "from-amber-300/20 to-orange-300/5",
  },
  {
    id: "crypto-valley",
    title: "Vale Cripto",
    icon: "💠",
    description: "Gerencie riscos e patrimônio em um terreno volátil.",
    missionIds: ["wealth-management"],
    position: { x: 68, y: 76 },
    tone: "from-cyan-300/20 to-violet-300/5",
  },
  {
    id: "crisis-territory",
    title: "Território das Crises",
    icon: "⛈️",
    description: "Enfrente eventos econômicos adversos e registre sua escolha.",
    missionIds: ["economic-crisis"],
    position: { x: 80, y: 38 },
    tone: "from-rose-300/20 to-slate-300/5",
  },
  {
    id: "investor-tower",
    title: "Torre do Investidor",
    icon: "🗼",
    description: "Complete a simulação, revise tudo e alcance o topo.",
    missionIds: ["final-simulation", "final-quiz"],
    position: { x: 91, y: 62 },
    tone: "from-yellow-300/20 to-amber-300/5",
  },
] as const;

export interface MissionProgressInput {
  name: string;
  avatarId: string;
  initialQuizScore: number | null;
  analyzedInvestmentIds: string[];
  simulationState: {
    initialCapitalCents?: number;
    currentPeriodIndex: number;
    history: {
      periodIndex: number;
      investedValueCents?: number;
      cashCents?: number;
      availableIncomeCents?: number;
    }[];
    investorDecisions: { eventId?: string }[];
  } | null;
  finalQuizScore: number | null;
  villageQuestCompleted?: boolean;
  fixedIncomeQuestCompleted?: boolean;
  stockCityQuestCompleted?: boolean;
  realEstateQuestCompleted?: boolean;
  cryptoValleyQuestCompleted?: boolean;
  crisisTerritoryQuestCompleted?: boolean;
  investorTowerChallengesCompleted?: boolean;
  missionXpAwarded?: readonly MissionId[];
  capitalAllocationGoalReached?: boolean;
  capitalAllocationPeakCents?: number;
}

const ECONOMIC_CRISIS_EVENTS = new Set([
  "crise-cambial",
  "recessao",
  "recessao-forte",
  "choque-juros",
  "crise-setorial",
  "crise-imobiliaria",
]);

export function getCompletedMissions(
  progress: MissionProgressInput,
): MissionId[] {
  const completed = new Set<MissionId>();
  const simulation = progress.simulationState;
  const decisions = simulation?.investorDecisions ?? [];

  if (
    progress.villageQuestCompleted ||
    progress.missionXpAwarded?.includes("identity")
  ) {
    completed.add("identity");
  }
  if (
    progress.fixedIncomeQuestCompleted ||
    progress.initialQuizScore !== null
  ) {
    completed.add("initial-quiz");
  }
  if (
    progress.stockCityQuestCompleted ||
    progress.analyzedInvestmentIds.length > 0
  ) {
    completed.add("market-analysis");
  }
  if (simulation && simulation.history.length > 0) {
    completed.add("first-portfolio");
  }
  if (
    progress.realEstateQuestCompleted ||
    progress.missionXpAwarded?.includes("first-market-day")
  ) {
    completed.add("first-market-day");
  }
  if (
    progress.crisisTerritoryQuestCompleted ||
    progress.missionXpAwarded?.includes("economic-crisis") ||
    decisions.some((decision) =>
      ECONOMIC_CRISIS_EVENTS.has(decision.eventId ?? ""),
    )
  ) {
    completed.add("economic-crisis");
  }
  if (
    progress.cryptoValleyQuestCompleted ||
    progress.missionXpAwarded?.includes("wealth-management")
  ) {
    completed.add("wealth-management");
  }
  if (
    simulation &&
    simulation.currentPeriodIndex >= 6 &&
    simulation.history.some((snapshot) => snapshot.periodIndex >= 6)
  ) {
    completed.add("final-simulation");
  }
  if (
    completed.has("final-simulation") &&
    progress.finalQuizScore !== null &&
    progress.investorTowerChallengesCompleted
  ) {
    completed.add("final-quiz");
  }

  return CAMPAIGN_MISSIONS.flatMap((mission) =>
    completed.has(mission.id) ? [mission.id] : [],
  );
}

export function getCompletedJourneyMissions(
  progress: MissionProgressInput,
): MissionId[] {
  const completed = new Set<MissionId>();
  const simulation = progress.simulationState;
  const hasCompletedSimulation = Boolean(
    simulation &&
      simulation.currentPeriodIndex >= 6 &&
      simulation.history.some((snapshot) => snapshot.periodIndex >= 6),
  );
  const hasStartedSimulation = Boolean(simulation?.history.length);

  if (progress.villageQuestCompleted) completed.add("identity");
  if (
    completed.has("identity") &&
    progress.fixedIncomeQuestCompleted
  ) {
    completed.add("initial-quiz");
  }
  if (completed.has("initial-quiz")) {
    if (progress.stockCityQuestCompleted) {
      completed.add("market-analysis");
    }
    if (hasStartedSimulation) completed.add("first-portfolio");
  }
  if (
    completed.has("market-analysis") &&
    completed.has("first-portfolio") &&
    progress.realEstateQuestCompleted
  ) {
    completed.add("first-market-day");
  }
  if (
    completed.has("first-market-day") &&
    progress.cryptoValleyQuestCompleted
  ) {
    completed.add("wealth-management");
  }
  if (
    completed.has("wealth-management") &&
    progress.crisisTerritoryQuestCompleted
  ) {
    completed.add("economic-crisis");
  }
  if (completed.has("economic-crisis") && hasCompletedSimulation) {
    completed.add("final-simulation");
  }
  if (
    completed.has("final-simulation") &&
    progress.investorTowerChallengesCompleted &&
    progress.finalQuizScore !== null
  ) {
    completed.add("final-quiz");
  }

  return CAMPAIGN_MISSIONS.flatMap((mission) =>
    completed.has(mission.id) ? [mission.id] : [],
  );
}

export function getCurrentJourneyMission(
  progress: MissionProgressInput,
): CampaignMission | null {
  const completed = new Set(getCompletedJourneyMissions(progress));
  const currentRegion = JOURNEY_REGIONS.find(
    (region) => !region.missionIds.every((id) => completed.has(id)),
  );
  if (!currentRegion) return null;
  return (
    CAMPAIGN_MISSIONS.find(
      (mission) =>
        currentRegion.missionIds.includes(mission.id) &&
        !completed.has(mission.id),
    ) ?? null
  );
}

export function isJourneyRegionUnlocked(
  regionId: string,
  progress: MissionProgressInput,
): boolean {
  const targetIndex = JOURNEY_REGIONS.findIndex(
    (region) => region.id === regionId,
  );
  if (targetIndex < 0) return false;

  const completed = new Set(getCompletedJourneyMissions(progress));
  const currentIndex = JOURNEY_REGIONS.findIndex(
    (region) => !region.missionIds.every((id) => completed.has(id)),
  );
  const target = JOURNEY_REGIONS[targetIndex];
  const targetCompleted = target.missionIds.every((id) =>
    completed.has(id),
  );

  return targetCompleted || (currentIndex >= 0 && targetIndex <= currentIndex);
}

export function getStudentJourneyStatus({
  completedMissionCount,
  hasStarted,
}: {
  completedMissionCount: number;
  hasStarted: boolean;
}): "not_started" | "in_progress" | "completed" {
  if (completedMissionCount >= CAMPAIGN_MISSIONS.length) return "completed";
  return hasStarted ? "in_progress" : "not_started";
}

export function getMissionXpReward(
  missionId: MissionId,
  achievements: readonly string[],
) {
  const mission = CAMPAIGN_MISSIONS.find((item) => item.id === missionId);
  if (!mission?.relatedAchievement) return MISSION_XP;
  return achievements.includes(mission.relatedAchievement) ? 0 : MISSION_XP;
}
