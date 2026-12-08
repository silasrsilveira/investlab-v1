import type { MarketEvent } from "./event";

export type DecisionType = "BUY" | "SELL" | "HOLD" | "REBALANCE" | "REINVEST";

export interface TradeRecord {
  type: "BUY" | "SELL";
  investmentId: string;
  code: string;
  name: string;
  quantity: number;
  priceCents: number;
  valueCents: number;
  averageCostCents: number;
  cashAfterCents: number;
}

export interface InvestorDecision {
  id: string;
  periodIndex: number;
  periodLabel: string;
  eventId?: string;
  eventTitle?: string;
  event?: MarketEvent;
  type: DecisionType;
  justification: string;
  portfolioValueCents: number;
  cashCents: number;
  trades: TradeRecord[];
}
