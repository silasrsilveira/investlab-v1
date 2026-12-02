import type { MarketEvent } from "../types/event";

export const ECONOMIC_EVENTS: Omit<MarketEvent, "periodIndex" | "periodLabel">[] = [
  {
    id: "juros-em-alta",
    category: "econômico",
    title: "Juros em alta",
    description: "A inflação permanece pressionada e a autoridade monetária decide elevar os juros.",
  },
  {
    id: "recessao",
    category: "econômico",
    title: "Recessão econômica",
    description: "A economia entra em um período de contração e o ritmo de atividade diminui.",
  },
  {
    id: "expansao",
    category: "econômico",
    title: "Expansão econômica",
    description: "A atividade econômica acelera e setores ligados ao consumo ganham movimento.",
  },
  {
    id: "inflacao",
    category: "econômico",
    title: "Inflação elevada",
    description: "A inflação ganha força e os custos das empresas passam por pressão.",
  },
  {
    id: "euforia",
    category: "mercado",
    title: "Euforia de mercado",
    description: "Os investidores aumentam significativamente a disposição para assumir risco.",
  },
  {
    id: "correcao",
    category: "mercado",
    title: "Correção de mercado",
    description: "Após forte valorização, os preços passam por uma correção.",
  },
  {
    id: "credito",
    category: "crédito",
    title: "Crise de crédito",
    description: "A inadimplência aumenta e o financiamento fica mais restritivo.",
  },
  {
    id: "crise-imobiliaria",
    category: "imobiliário",
    title: "Crise imobiliária",
    description: "A vacância aumenta e novas locações diminuem em diversos segmentos.",
  },
  {
    id: "recuperacao-imobiliaria",
    category: "imobiliário",
    title: "Recuperação imobiliária",
    description: "A ocupação aumenta e novos contratos são celebrados.",
  },
  {
    id: "recessao-forte",
    category: "econômico",
    title: "Recessão forte",
    description: "A contração econômica se prolonga e aumenta a pressão sobre receita, crédito e ocupação.",
  },
  {
    id: "choque-juros",
    category: "econômico",
    title: "Choque de juros",
    description: "A taxa de juros sobe rapidamente e altera o custo de financiamento de empresas e fundos.",
  },
  {
    id: "crise-setorial",
    category: "setorial",
    title: "Crise setorial",
    description: "Um conjunto específico de setores fictícios enfrenta uma mudança desfavorável.",
  },
  {
    id: "falencia-corporativa",
    category: "corporativo",
    title: "Deterioração corporativa",
    description: "Uma combinação de pressão operacional e financeira atinge determinadas empresas.",
  },
];
