export type EventCategory =
  | "econômico"
  | "setorial"
  | "corporativo"
  | "crédito"
  | "imobiliário"
  | "mercado"
  | "oportunidade";

export interface MarketEvent {
  id: string;
  category: EventCategory;
  title: string;
  description: string;
  periodIndex: number;
  periodLabel: string;
}
