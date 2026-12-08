import { INVESTMENTS } from "../data/investments";
import type { ClassroomSettings } from "./classroomTypes";
import { createPeriodEvent } from "./eventEngine";
import {
  INVESTMENT_PROFILE_RULES,
  isInvestmentProfile,
} from "./investment-categories";
import {
  createInitialSimulationState,
  type SimulationState,
} from "./simulationEngine";
import { executeTradingDecision } from "./tradingEngine";

export function initializeJourneyPortfolio(
  simulation: SimulationState | null,
  classroom: ClassroomSettings,
): SimulationState {
  return simulation ?? createInitialSimulationState(
    classroom.seed,
    INVESTMENTS,
    {},
    classroom.initialCapitalCents,
  );
}

export function buyStockForCity({
  simulation,
  investmentId,
  quantity,
  justification,
  profile,
}: {
  simulation: SimulationState;
  investmentId: string;
  quantity: number;
  justification: string;
  profile: string;
}): { state: SimulationState; error: string | null } {
  if (!Number.isSafeInteger(quantity) || quantity <= 0) {
    return { state: simulation, error: "Informe uma quantidade inteira maior que zero." };
  }
  const investment = INVESTMENTS.find(
    (item) => item.id === investmentId && item.subcategory === "Ações",
  );
  const asset = simulation.history.at(-1)?.assets.find(
    (item) => item.investmentId === investmentId,
  );
  if (!investment || !asset || asset.simulatedPriceCents <= 0) {
    return { state: simulation, error: "Cotação oficial indisponível para este ativo." };
  }
  if (!Number.isSafeInteger(asset.simulatedPriceCents * quantity)) {
    return { state: simulation, error: "O valor da ordem é muito alto." };
  }

  const event =
    simulation.pendingEvent ??
    simulation.confirmedEvent ??
    createPeriodEvent(
      simulation.seed,
      Math.min(simulation.currentPeriodIndex + 1, 6),
    );
  const maximum = isInvestmentProfile(profile)
    ? INVESTMENT_PROFILE_RULES[profile].maxAssetConcentrationPercent
    : 20;
  const result = executeTradingDecision(
    simulation,
    INVESTMENTS,
    "BUY",
    [{ investmentId, quantity }],
    [],
    justification,
    event,
    maximum,
  );
  if (result.error) return result;
  return {
    state: {
      ...result.state,
      lastEvent: event,
      confirmedEvent: event,
    },
    error: null,
  };
}
