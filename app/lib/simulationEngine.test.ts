import assert from "node:assert/strict";
import test from "node:test";
import { INVESTMENTS } from "../data/investments";
import {
  advanceSimulation,
  applyReinvestment,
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
      snapshot.investedValueCents +
        snapshot.cashCents +
        (snapshot.availableIncomeCents ?? 0),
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

test("catalog contains all required subcategory quantities", () => {
  const counts = new Map<string, number>();
  for (const investment of INVESTMENTS) {
    counts.set(investment.subcategory, (counts.get(investment.subcategory) ?? 0) + 1);
  }
  assert.equal(counts.get("Tesouro Direto"), 5);
  assert.equal(counts.get("CDB"), 7);
  assert.equal(counts.get("LCI e LCA"), 8);
  assert.equal(counts.get("Poupança"), 1);
  assert.equal(counts.get("Ações"), 20);
  assert.equal(counts.get("FIIs"), 12);
  assert.equal(counts.get("ETFs"), 8);
  assert.equal(counts.get("BDRs"), 8);
  assert.equal(counts.get("Fundos de Investimento"), 10);
  assert.equal(counts.get("Previdência Privada"), 6);
  assert.equal(counts.get("Criptomoedas"), 8);
  assert.equal(counts.get("Imóveis"), 6);
  const privateCreditCounts = new Map<string, number>();
  for (const investment of INVESTMENTS) {
    if (investment.instrumentType) {
      privateCreditCounts.set(
        investment.instrumentType,
        (privateCreditCounts.get(investment.instrumentType) ?? 0) + 1,
      );
    }
  }
  assert.equal(privateCreditCounts.get("LC"), 3);
  assert.equal(privateCreditCounts.get("LF"), 3);
  assert.equal(privateCreditCounts.get("CRI"), 4);
  assert.equal(privateCreditCounts.get("CRA"), 4);
  assert.equal(privateCreditCounts.get("Debêntures"), 6);
});

test("income is retained as available and may be maintained in cash", () => {
  let state = createInitialSimulationState(
    "income-test",
    investments,
    allocationsCents,
    5_000_000,
  );
  state = advanceSimulation(state, investments).state;
  const snapshot = state.history.at(-1)!;
  const available = snapshot.availableIncomeCents ?? 0;
  assert.equal(snapshot.portfolioValueCents, snapshot.investedValueCents + snapshot.cashCents + available);

  if (available > 0) {
    const result = applyReinvestment(state, {
      mode: "cash",
      destinations: [],
      profileMaximumPercent: 25,
      investments,
    });
    assert.equal(result.error, null);
    const cashResult = result.state.history.at(-1)!;
    assert.equal(cashResult.availableIncomeCents, 0);
    assert.equal(cashResult.cashCents, snapshot.cashCents + available);
  }
});

test("partial reinvestment never sends more than the available income", () => {
  let state = createInitialSimulationState(
    "partial-reinvestment-test",
    investments,
    allocationsCents,
    5_000_000,
  );
  state = advanceSimulation(state, investments).state;
  const available = state.history.at(-1)?.availableIncomeCents ?? 0;
  const destination = investments[0];
  const result = applyReinvestment(state, {
    mode: "partial",
    partialReinvestCents: available + 1,
    destinations: [{ investmentId: destination.id, amountCents: available + 1 }],
    profileMaximumPercent: 25,
    investments,
  });
  assert.match(result.error ?? "", /ultrapassam os rendimentos disponíveis/i);
});
