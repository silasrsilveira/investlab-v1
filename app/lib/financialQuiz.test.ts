import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateQuizScore,
  FINANCIAL_QUIZ_QUESTIONS,
  getQuizOptions,
} from "./financialQuiz";

test("quiz has ten questions and computes a percentage from correct answers", () => {
  assert.equal(FINANCIAL_QUIZ_QUESTIONS.length, 10);
  const answers = Object.fromEntries(
    FINANCIAL_QUIZ_QUESTIONS.map((question) => [
      question.id,
      question.correctOptionId,
    ]),
  );
  assert.equal(calculateQuizScore(answers), 100);
  assert.equal(calculateQuizScore({}), 0);
});

test("final alternatives are shuffled deterministically and differ from initial order", () => {
  for (const question of FINANCIAL_QUIZ_QUESTIONS) {
    const initialOrder = question.options.map((option) => option.id);
    const finalOrder = getQuizOptions(question, "stable-seed").map(
      (option) => option.id,
    );
    assert.notDeepEqual(finalOrder, initialOrder);
    assert.deepEqual(
      getQuizOptions(question, "stable-seed").map((option) => option.id),
      finalOrder,
    );
    assert.deepEqual([...finalOrder].sort(), [...initialOrder].sort());
  }
});
