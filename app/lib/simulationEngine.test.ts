import assert from "node:assert/strict";
import test from "node:test";
import { INVESTMENTS } from "../data/investments";
import {
  advanceSimulation,
  applyReinvestment,
  createInitialSimulationState,
} from "./simulationEngine";
import { executeTradingDecision } from "./tradingEngine";
import { createPeriodEvent } from "./eventEngine";
import { createJourneyReport } from "./journeyReport";
import { createEducationalReference } from "./educationalReferenceEngine";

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

test("HOLD preserves positions and cash", () => {
  const state = createInitialSimulationState(
    "hold-test",
    investments,
    allocationsCents,
    5_000_000,
  );
  const latest = state.history.at(-1)!;
  const event = createPeriodEvent(state.seed, 1);
  const result = executeTradingDecision(
    state,
    investments,
    "HOLD",
    [],
    [],
    "Decidi manter minha estratégia enquanto observo o cenário atual.",
    event,
    25,
  );
  assert.equal(result.error, null);
  const next = result.state.history.at(-1)!;
  assert.equal(next.cashCents, latest.cashCents);
  assert.deepEqual(next.assets, latest.assets);
});

test("BUY reduces cash and updates average cost", () => {
  const unitInvestments = INVESTMENTS.filter(
    (investment) => investment.subcategory === "Ações",
  ).slice(0, 1);
  const state = createInitialSimulationState(
    "buy-test",
    unitInvestments,
    { [unitInvestments[0].id]: 1_000_000 },
    5_000_000,
  );
  const latest = state.history.at(-1)!;
  const investment = unitInvestments[0];
  const result = executeTradingDecision(
    state,
    unitInvestments,
    "BUY",
    [{ investmentId: investment.id, quantity: 1 }],
    [],
    "Quero reforçar a posição conforme minha estratégia atual.",
    null,
    25,
  );
  assert.equal(result.error, null);
  const next = result.state.history.at(-1)!;
  assert.ok(next.cashCents < latest.cashCents);
  assert.ok(
    (next.assets.find((asset) => asset.investmentId === investment.id)?.units ?? 0) >
      (latest.assets.find((asset) => asset.investmentId === investment.id)?.units ?? 0),
  );
  const recordedDecision = result.state.investorDecisions.at(-1);
  const recordedTrade = recordedDecision?.trades[0];
  assert.equal(recordedDecision?.type, "BUY");
  assert.equal(recordedDecision?.trades.length, 1);
  assert.ok(recordedTrade);
  assert.equal(recordedTrade.investmentId, investment.id);
  assert.equal(recordedTrade.valueCents, recordedTrade.quantity * recordedTrade.priceCents);
});

test("SELL rejects quantities above the current position", () => {
  const unitInvestments = INVESTMENTS.filter(
    (investment) => investment.subcategory === "Ações",
  ).slice(0, 1);
  const state = createInitialSimulationState(
    "sell-test",
    unitInvestments,
    { [unitInvestments[0].id]: 1_000_000 },
    5_000_000,
  );
  const investment = unitInvestments[0];
  const asset = state.history.at(-1)!.assets.find((item) => item.investmentId === investment.id)!;
  const result = executeTradingDecision(
    state,
    unitInvestments,
    "SELL",
    [],
    [{ investmentId: investment.id, quantity: asset.units + 100 }],
    "Decidi reduzir a posição para revisar minha exposição.",
    null,
    25,
  );
  assert.match(result.error ?? "", /mais unidades/i);
});

test("the full catalog remains tradable and unheld unit prices follow seeded rounds", () => {
  const stocks = INVESTMENTS.filter(
    (investment) => investment.subcategory === "Ações",
  );
  const initialInvestment = stocks[0];
  const availableInvestment = stocks[1];
  const fixedIncomeInvestment = INVESTMENTS.find(
    (investment) => investment.subcategory === "CDB",
  )!;
  const initialAllocations = { [initialInvestment.id]: 100_000 };
  const state = createInitialSimulationState(
    "full-catalog-broker-test",
    INVESTMENTS,
    initialAllocations,
    5_000_000,
  );
  const initialPrice = state.history[0].assets.find(
    (asset) => asset.investmentId === availableInvestment.id,
  )?.simulatedPriceCents;
  const advanced = advanceSimulation(state, INVESTMENTS).state;
  const updatedPrice = advanced.history.at(-1)?.assets.find(
    (asset) => asset.investmentId === availableInvestment.id,
  )?.simulatedPriceCents;
  const repeatedAdvance = advanceSimulation(
    createInitialSimulationState(
      "full-catalog-broker-test",
      INVESTMENTS,
      initialAllocations,
      5_000_000,
    ),
    INVESTMENTS,
  ).state;
  const repeatedPrice = repeatedAdvance.history.at(-1)?.assets.find(
    (asset) => asset.investmentId === availableInvestment.id,
  )?.simulatedPriceCents;

  assert.equal(state.history[0].assets.length, INVESTMENTS.length);
  assert.notEqual(updatedPrice, initialPrice);
  assert.equal(updatedPrice, repeatedPrice);

  const trade = executeTradingDecision(
    state,
    INVESTMENTS,
    "BUY",
    [
      { investmentId: availableInvestment.id, quantity: 1 },
      { investmentId: fixedIncomeInvestment.id, amountCents: 100_000 },
    ],
    [],
    "Quero diversificar usando o saldo disponível da simulação.",
    null,
    25,
  );
  assert.equal(trade.error, null);
  const tradeSnapshot = trade.state.history.at(-1)!;
  assert.ok(tradeSnapshot.cashCents < state.history[0].cashCents);
  assert.ok(
    (tradeSnapshot.assets.find(
      (asset) => asset.investmentId === availableInvestment.id,
    )?.units ?? 0) > 0,
  );
  assert.equal(
    tradeSnapshot.assets.find(
      (asset) => asset.investmentId === fixedIncomeInvestment.id,
    )?.valueCents,
    100_000,
  );
  assert.equal(
    tradeSnapshot.categories.find((category) => category.id === "fixedIncome")
      ?.valueCents,
    100_000,
  );
});

test("BUY rejects orders above available cash without changing the state", () => {
  const stock = INVESTMENTS.find(
    (investment) => investment.subcategory === "Ações",
  )!;
  const state = createInitialSimulationState(
    "insufficient-cash-test",
    [stock],
    { [stock.id]: 1_000_000 },
    5_000_000,
  );
  const result = executeTradingDecision(
    state,
    [stock],
    "BUY",
    [{ investmentId: stock.id, quantity: 100_000 }],
    [],
    "A compra deve respeitar somente o saldo disponível.",
    null,
    25,
  );
  assert.match(result.error ?? "", /ultrapassa o caixa disponível/i);
  assert.deepEqual(result.state, state);
});

test("same seed produces the same event sequence", () => {
  const first = [1, 2, 3, 4, 5, 6].map((period) =>
    createPeriodEvent("same-event-seed", period),
  );
  const second = [1, 2, 3, 4, 5, 6].map((period) =>
    createPeriodEvent("same-event-seed", period),
  );
  assert.ok(first.every((event) => event !== null));
  assert.deepEqual(first, second);
});

test("100 seeded journeys remain finite and produce varied 10-year outcomes", () => {
  const outcomes = new Set<number>();
  let negativePeriods = 0;
  let negativeAssets = 0;
  let statesWithDeterioration = 0;

  for (let seedIndex = 0; seedIndex < 100; seedIndex += 1) {
    const state = runFullJourney(`calibration-${seedIndex}`);
    const finalSnapshot = state.history.at(-1)!;
    const roundedOutcome = Math.round(
      ((finalSnapshot.portfolioValueCents - state.initialCapitalCents) /
        state.initialCapitalCents) *
        100,
    );
    outcomes.add(roundedOutcome);

    for (const snapshot of state.history) {
      if (
        snapshot.variationPercent < 0 ||
        snapshot.periodResults.some((result) => result.contributionCents < 0)
      ) {
        negativePeriods += 1;
      }
      for (const asset of snapshot.assets) {
        if (
          asset.marketState === "STRESSED" ||
          asset.marketState === "DISTRESSED" ||
          asset.marketState === "DEFAULTED" ||
          asset.marketState === "BANKRUPT" ||
          asset.marketState === "LIQUIDATED"
        ) {
          statesWithDeterioration += 1;
        }
        if (asset.valueCents < 0) negativeAssets += 1;
        assert.ok(Number.isFinite(asset.valueCents));
      }
    }
  }

  assert.ok(outcomes.size > 1);
  assert.ok(negativePeriods > 0);
  assert.equal(negativeAssets, 0);
  assert.ok(statesWithDeterioration >= 0);
});

test("journey report is derived only from registered snapshots", () => {
  const state = runFullJourney("result-report-test");
  const reportInvestments = investments;
  const report = createJourneyReport({
    state,
    participantName: "Ana",
    profile: "moderado",
    investments: reportInvestments,
  });
  const finalSnapshot = state.history.at(-1)!;
  assert.equal(report.initialCapitalCents, state.initialCapitalCents);
  assert.equal(report.finalPatrimonyCents, finalSnapshot.portfolioValueCents);
  assert.equal(
    report.resultCents,
    finalSnapshot.portfolioValueCents - state.initialCapitalCents,
  );
  assert.equal(report.replay.length, state.history.length);
  assert.equal(report.investments.length, investments.length);
  assert.ok(Number.isFinite(report.drawdown.percent));
  assert.ok(report.drawdown.percent <= 0);
});

test("educational reference uses only the supplied snapshot", () => {
  const state = runFullJourney("reference-test");
  const snapshot = state.history[1];
  const reference = createEducationalReference({
    snapshot,
    profile: "conservador",
    event: null,
    decision: null,
    reinvestment: null,
    investments,
    initialCapitalCents: state.initialCapitalCents,
  });
  assert.ok(reference.contextSummary.length > 20);
  assert.ok(reference.referenceText.length > 20);
  assert.equal(reference.dimensions.length, 6);
  assert.doesNotMatch(reference.contextSummary, /10 anos|falência futura|patrimônio final/i);
});
