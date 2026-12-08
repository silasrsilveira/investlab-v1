export type EventCategory =
  | "econômico"
  | "setorial"
  | "corporativo"
  | "crédito"
  | "imobiliário"
  | "mercado"
  | "oportunidade";

export type NewsCategory = "Economia" | "Empresas" | "Imóveis" | "Mercado";
export type EconomicTone = "positive" | "negative" | "neutral";

export interface MarketEvent {
  id: string;
  category: EventCategory;
  newsCategory?: NewsCategory;
  economicTone?: EconomicTone;
  educationalNote?: string;
  isSurprise?: boolean;
  title: string;
  description: string;
  periodIndex: number;
  periodLabel: string;
}
