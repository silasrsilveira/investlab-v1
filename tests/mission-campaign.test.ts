import assert from "node:assert/strict";
import test from "node:test";
import {
  CAMPAIGN_MISSIONS,
  getCompletedMissions,
  getMissionXpReward,
  type MissionProgressInput,
} from "../app/lib/missionCampaign";

const emptyProgress: MissionProgressInput = {
  name: "",
  avatarId: "bull",
  initialQuizScore: null,
  analyzedInvestmentIds: [],
  simulationState: null,
  finalQuizScore: null,
};

test("campaign defines the nine ordered learning missions", () => {
  assert.deepEqual(
    CAMPAIGN_MISSIONS.map((mission) => mission.title),
    [
      "Identidade",
      "Quiz Inicial",
      "Análise de Mercado",
      "Primeira Carteira",
      "Primeiro Pregão",
      "Crise Econômica",
      "Gestão de Patrimônio",
      "Simulação Final",
      "Quiz Final",
    ],
  );
});

test("missions complete only from recorded learner progress", () => {
  assert.deepEqual(getCompletedMissions(emptyProgress), []);
  assert.deepEqual(
    getCompletedMissions({
      ...emptyProgress,
      name: "Ana",
      initialQuizScore: 0,
      analyzedInvestmentIds: ["asset-1"],
    }),
    ["identity", "initial-quiz", "market-analysis"],
  );
});

test("decisions, crisis events and full simulation determine later missions", () => {
  const simulation: NonNullable<MissionProgressInput["simulationState"]> = {
    currentPeriodIndex: 6,
    history: [{ periodIndex: 0 }, { periodIndex: 6 }],
    investorDecisions: [
      { eventId: "dados-mistos" },
      { eventId: "crise-cambial" },
      { eventId: "expansao" },
    ],
  };
  assert.deepEqual(
    getCompletedMissions({
      ...emptyProgress,
      simulationState: simulation,
      finalQuizScore: 0,
    }),
    [
      "first-portfolio",
      "first-market-day",
      "economic-crisis",
      "wealth-management",
      "final-simulation",
      "final-quiz",
    ],
  );
});

test("mission XP does not duplicate XP already granted by its medal", () => {
  assert.equal(getMissionXpReward("first-portfolio", ["first-portfolio"]), 0);
  assert.equal(getMissionXpReward("final-simulation", ["long-term-vision"]), 0);
  assert.equal(getMissionXpReward("first-portfolio", []), 50);
  assert.equal(getMissionXpReward("market-analysis", []), 50);
});
