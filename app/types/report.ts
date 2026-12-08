import type { InvestorDecision } from "./decision";
import type { InvestmentMacroCategoryId } from "../lib/investment-categories";
import type { MarketEvent } from "./event";
import type { ReinvestmentDecision, SimulationSnapshot, SimulationState } from "../lib/simulationEngine";
import type { Investment } from "./investment";

export interface CategoryReport {
  id: InvestmentMacroCategoryId | "cash";
  name: string;
  initialCents: number;
  contributionsCents: number;
  finalCents: number;
  incomeCents: number;
  resultCents: number;
  returnPercent: number;
}

export interface InvestmentReport {
  investmentId: string;
  code: string;
  name: string;
  initialCents: number;
  contributionsCents: number;
  withdrawalsCents: number;
  incomeCents: number;
  reinvestedIncomeCents: number;
  finalCents: number;
  resultCents: number;
  returnPercent: number;
  status: "Ativo" | "Recuperação" | "Default" | "Falência" | "Liquidação";
}

export interface DrawdownReport {
  percent: number;
  peakCents: number;
  troughCents: number;
  peakPeriodLabel: string;
  troughPeriodLabel: string;
}

export interface EventReport {
  periodIndex: number;
  periodLabel: string;
  event: MarketEvent;
  beforeCents: number;
  afterCents: number;
  impactPercent: number;
}

export interface ReplayStep {
  snapshot: SimulationSnapshot;
  decision: InvestorDecision | null;
  reinvestment: ReinvestmentDecision | null;
  nextSnapshot: SimulationSnapshot | null;
  event: MarketEvent | null;
  initialDistribution: Array<{ name: string; cents: number }>;
  educationalReference: EducationalReference;
}

export interface EducationalDimension {
  label: "Diversificação" | "Gestão de risco" | "Liquidez" | "Concentração" | "Coerência com o perfil" | "Análise de fundamentos";
  level: "Coerente" | "Atenção" | "Maior exposição";
  detail: string;
}

export interface EducationalReference {
  contextSummary: string;
  referenceText: string;
  cautionText: string;
  dimensions: EducationalDimension[];
}

export interface JourneyReport {
  participantName: string;
  quiz: {
    initialScore: number | null;
    finalScore: number | null;
    learningGainPoints: number | null;
  };
  initialCapitalCents: number;
  finalPatrimonyCents: number;
  resultCents: number;
  returnPercent: number;
  totalIncomeCents: number;
  reinvestedCents: number;
  cashCents: number;
  availableIncomeCents: number;
  drawdown: DrawdownReport;
  categories: CategoryReport[];
  investments: InvestmentReport[];
  events: EventReport[];
  decisions: InvestorDecision[];
  reinvestments: ReinvestmentDecision[];
  replay: ReplayStep[];
  buyCount: number;
  sellCount: number;
  holdCount: number;
  rebalanceCount: number;
  reinvestCount: number;
  maxVariableExposurePercent: number;
  lowestCashCents: number;
  highestCashCents: number;
  operationsDuringNegativePeriods: number;
  operationsDuringPositivePeriods: number;
  maxIndividualConcentrationPercent: number;
  stateHistory: Array<{
    periodLabel: string;
    investmentId: string;
    code: string;
    name: string;
    status: InvestmentReport["status"];
  }>;
}

export interface ReportInput {
  state: SimulationState;
  participantName: string;
  profile?: string;
  investments: Investment[];
  quizResults?: {
    initialScore: number | null;
    finalScore: number | null;
  };
}
