import assert from "node:assert/strict";
import test from "node:test";
import { INVESTMENTS } from "../data/investments";
import { getCompletedJourneyMissions, getMissionXpReward } from "./missionCampaign";
import { buyStockForCity, initializeJourneyPortfolio } from "./stockCityTrading";
import type { SimulationState } from "./simulationEngine";

const classroom = {
  id: "classroom",
  name: "Turma",
  seed: "stock-city-test",
  initialCapitalCents: 2_000_000,
  durationYears: 10,
};
const company = INVESTMENTS.find((item) => item.code === "AURR3")!;
const justification = "Fundamentos e riscos foram avaliados antes da compra.";

test("RPG portfolio starts once with the classroom capital in cash", () => {
  const state = initializeJourneyPortfolio(null, classroom);
  assert.equal(state.seed, classroom.seed);
  assert.equal(state.initialCapitalCents, classroom.initialCapitalCents);
  assert.equal(state.history[0].cashCents, classroom.initialCapitalCents);
  assert.equal(state.history[0].investedValueCents, 0);
  assert.equal(initializeJourneyPortfolio(state, classroom), state);
});

test("stock order uses official price, updates the same portfolio and survives serialization", () => {
  const state = initializeJourneyPortfolio(null, classroom);
  const price = state.history[0].assets.find((item) => item.investmentId === company.id)!.simulatedPriceCents;
  const result = buyStockForCity({
    simulation: state,
    investmentId: company.id,
    quantity: 3,
    justification,
    profile: "",
  });
  assert.equal(result.error, null);
  const restored = JSON.parse(JSON.stringify(result.state)) as SimulationState;
  const snapshot = restored.history.at(-1)!;
  assert.equal(snapshot.cashCents, classroom.initialCapitalCents - price * 3);
  assert.equal(snapshot.portfolioValueCents, classroom.initialCapitalCents);
  assert.equal(snapshot.assets.find((item) => item.investmentId === company.id)?.units, 3);
  assert.equal(restored.investorDecisions.at(-1)?.trades[0].priceCents, price);
  assert.equal(restored.investorDecisions.at(-1)?.justification, justification);
  const completed = getCompletedJourneyMissions({
    name: "Aluno", avatarId: "bull", initialQuizScore: null,
    analyzedInvestmentIds: [], simulationState: restored, finalQuizScore: null,
    villageQuestCompleted: true, fixedIncomeQuestCompleted: true,
    stockCityQuestCompleted: true,
  });
  assert.ok(completed.includes("market-analysis"));
  assert.ok(completed.includes("first-portfolio"));
  assert.equal(getMissionXpReward("market-analysis", []), 50);
});

test("invalid quantities and insufficient cash do not modify the portfolio", () => {
  const state = initializeJourneyPortfolio(null, classroom);
  for (const quantity of [0, -1, 1.5, Number.POSITIVE_INFINITY, 1_000_000]) {
    const result = buyStockForCity({
      simulation: state,
      investmentId: company.id,
      quantity,
      justification,
      profile: "",
    });
    assert.ok(result.error);
    assert.equal(result.state, state);
  }
  assert.equal(state.history[0].cashCents, classroom.initialCapitalCents);
  assert.equal(state.investorDecisions.length, 0);
});
