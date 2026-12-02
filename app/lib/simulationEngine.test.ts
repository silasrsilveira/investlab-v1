import assert from "node:assert/strict";
import test from "node:test";
import { INVESTMENTS } from "../data/investments";
import {
  advanceSimulation,
  createInitialSimulationState,
} from "./simulationEngine";

const investments = INVESTMENTS.slice(0, 12);
const allocationsCents = Object.fromEntries(
  investments.map((investment) => [investment.id, 100_000]),
);

function runFullJourney(seed: string) {
  let state = createInitialSimulationState(
    seed,
    investments,
    allocationsCents,
    5_000_000,
  );
  while (state.currentPeriodIndex < 6) {
    state = advanceSimulation(state, investments).state;
  }
  return state;
}

test("the same seed and portfolio produce identical results", () => {
  assert.deepEqual(runFullJourney("class-seed-2026"), runFullJourney("class-seed-2026"));
});

test("all selected assets are calculated and every timeline period is recorded", () => {
  const state = runFullJourney("asset-count-test");
  assert.equal(state.history.length, 7);
  assert.equal(state.history.at(-1)?.assets.length, 12);
  assert.deepEqual(
    state.history.map((snapshot) => snapshot.periodLabel),
    ["Dia 0", "3 meses", "6 meses", "1 ano", "3 anos", "5 anos", "10 anos"],
  );
});

test("cash remains part of portfolio value and all monetary values stay finite and non-negative", () => {
  const state = runFullJourney("money-integrity-test");
  for (const snapshot of state.history) {
    assert.equal(
      snapshot.portfolioValueCents,
      snapshot.investedValueCents + snapshot.cashCents,
    );
    for (const amount of [
      snapshot.portfolioValueCents,
      snapshot.investedValueCents,
      snapshot.cashCents,
      snapshot.incomeReceivedCents,
      snapshot.dividendReceivedCents,
      snapshot.cumulativeIncomeCents,
      snapshot.cumulativeDividendCents,
      ...snapshot.assets.map((asset) => asset.valueCents),
      ...snapshot.assets.map((asset) => asset.cumulativeIncomeCents),
    ]) {
      assert.ok(Number.isFinite(amount));
      assert.ok(amount >= 0);
    }
  }
});

test("initial snapshot matches starting capital and allocations", () => {
  const state = createInitialSimulationState(
    "initial-period-test",
    investments,
    allocationsCents,
    5_000_000,
  );
  const initialSnapshot = state.history[0];
  assert.equal(initialSnapshot.periodLabel, "Dia 0");
  assert.equal(initialSnapshot.portfolioValueCents, 5_000_000);
  assert.equal(initialSnapshot.investedValueCents, 1_200_000);
  assert.equal(initialSnapshot.cashCents, 3_800_000);
});
