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
  relatedAchievement?: "first-portfolio" | "long-term-vision";
}

export const CAMPAIGN_MISSIONS: readonly CampaignMission[] = [
  {
    id: "identity",
    title: "Identidade",
    objective: "Informe seu nome e personalize o avatar do investidor.",
    href: "/desafio",
    icon: "🪪",
  },
  {
    id: "initial-quiz",
    title: "Quiz Inicial",
    objective: "Responda ao quiz inicial. Erros não bloqueiam a jornada.",
    href: "/quiz/inicial",
    icon: "🧠",
  },
  {
    id: "market-analysis",
    title: "Análise de Mercado",
    objective: "Abra a análise detalhada de pelo menos um investimento.",
    href: "/mercado",
    icon: "🔎",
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
    title: "Primeiro Pregão",
    objective: "Registre sua primeira decisão diante de uma notícia.",
    href: "/home-broker",
    icon: "📈",
  },
  {
    id: "economic-crisis",
    title: "Crise Econômica",
    objective: "Registre uma decisão durante um evento econômico adverso.",
    href: "/home-broker",
    icon: "🌩️",
  },
  {
    id: "wealth-management",
    title: "Gestão de Patrimônio",
    objective: "Registre três decisões ao longo da simulação.",
    href: "/home-broker",
    icon: "⚖️",
  },
  {
    id: "final-simulation",
    title: "Simulação Final",
    objective: "Avance a simulação até o período de 10 anos.",
    href: "/simulacao",
    icon: "🏁",
    relatedAchievement: "long-term-vision",
  },
  {
    id: "final-quiz",
    title: "Quiz Final",
    objective: "Conclua o quiz final e revise as explicações.",
    href: "/quiz/final",
    icon: "🎓",
  },
] as const;

export interface MissionProgressInput {
  name: string;
  avatarId: string;
  initialQuizScore: number | null;
  analyzedInvestmentIds: string[];
  simulationState: {
    currentPeriodIndex: number;
    history: { periodIndex: number }[];
    investorDecisions: { eventId?: string }[];
  } | null;
  finalQuizScore: number | null;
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

  if (progress.name.trim() && progress.avatarId.trim()) {
    completed.add("identity");
  }
  if (progress.initialQuizScore !== null) completed.add("initial-quiz");
  if (progress.analyzedInvestmentIds.length > 0) {
    completed.add("market-analysis");
  }
  if (simulation && simulation.history.length > 0) {
    completed.add("first-portfolio");
  }
  if (decisions.length > 0) completed.add("first-market-day");
  if (
    decisions.some((decision) =>
      ECONOMIC_CRISIS_EVENTS.has(decision.eventId ?? ""),
    )
  ) {
    completed.add("economic-crisis");
  }
  if (decisions.length >= 3) completed.add("wealth-management");
  if (
    simulation &&
    simulation.currentPeriodIndex >= 6 &&
    simulation.history.some((snapshot) => snapshot.periodIndex >= 6)
  ) {
    completed.add("final-simulation");
  }
  if (progress.finalQuizScore !== null) completed.add("final-quiz");

  return CAMPAIGN_MISSIONS.flatMap((mission) =>
    completed.has(mission.id) ? [mission.id] : [],
  );
}

export function getMissionXpReward(
  missionId: MissionId,
  achievements: readonly string[],
) {
  const mission = CAMPAIGN_MISSIONS.find((item) => item.id === missionId);
  if (!mission?.relatedAchievement) return MISSION_XP;
  return achievements.includes(mission.relatedAchievement) ? 0 : MISSION_XP;
}
