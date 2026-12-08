import { ECONOMIC_EVENTS } from "../data/simulationEvents";
import type { MarketEvent } from "../types/event";
import { SIMULATION_PERIODS } from "./simulationEngine";

function hash(seed: string): number {
  let value = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    value ^= seed.charCodeAt(index);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
}

export function createPeriodEvent(seed: string, periodIndex: number): MarketEvent | null {
  if (periodIndex <= 0) return null;
  const random = hash(`${seed}|event|${periodIndex}`);
  const isQuietPeriod = random % 5 === 0 && periodIndex !== 6;
  const eventTemplate = isQuietPeriod
    ? ECONOMIC_EVENTS.find((event) => event.id === "dados-mistos")
    : ECONOMIC_EVENTS[random % ECONOMIC_EVENTS.length];
  if (!eventTemplate) {
    throw new Error("O catálogo não contém uma notícia econômica válida.");
  }
  return {
    ...eventTemplate,
    periodIndex,
    periodLabel: SIMULATION_PERIODS[periodIndex].label,
  };
}
