import assert from "node:assert/strict";
import test from "node:test";
import { getProgressCelebrations } from "../app/lib/progressCelebrations";

const empty = {
  ownerId: "student-1",
  xp: 0,
  achievements: [],
  missionXpAwarded: [],
} as const;

test("new medal and related mission celebrate once with the medal XP", () => {
  const celebrations = getProgressCelebrations(empty, {
    ...empty,
    xp: 50,
    achievements: ["first-portfolio"],
    missionXpAwarded: ["first-portfolio"],
  });

  assert.equal(celebrations.length, 1);
  assert.equal(celebrations[0].type, "achievement");
  assert.equal(celebrations[0].xp, 50);
  assert.match(celebrations[0].missionTitle ?? "", /Primeira Carteira/);
});

test("a completed mission celebrates without duplicating XP", () => {
  const previous = {
    ...empty,
    achievements: ["first-portfolio"] as const,
    missionXpAwarded: ["first-portfolio"] as const,
    xp: 50,
  };
  const celebrations = getProgressCelebrations(previous, {
    ...previous,
    missionXpAwarded: ["first-portfolio", "initial-quiz"],
    xp: 100,
  });

  assert.equal(celebrations.length, 1);
  assert.equal(celebrations[0].type, "mission");
  assert.equal(celebrations[0].xp, 50);
  assert.deepEqual(celebrations[0].levelUpNames, ["Analista"]);
});

test("persisted progress does not create new celebrations", () => {
  const unlocked = {
    ...empty,
    xp: 50,
    achievements: ["first-portfolio"] as const,
    missionXpAwarded: ["first-portfolio"] as const,
  };

  assert.deepEqual(getProgressCelebrations(unlocked, unlocked), []);
});
