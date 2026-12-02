import type { InvestorDecision } from "../types/decision";
import type { ReinvestmentDecision } from "./simulationEngine";
import type { EducationalDimension, EducationalReference } from "../types/report";
import type { Investment } from "../types/investment";
import type { MarketEvent } from "../types/event";
import type { SimulationSnapshot } from "./simulationEngine";
import { formatCurrencyFromCents, formatPercentage } from "./portfolio-allocation";

export interface EducationalReferenceInput {
  snapshot: SimulationSnapshot;
  profile?: string;
  event: MarketEvent | null;
  decision: InvestorDecision | null;
  reinvestment: ReinvestmentDecision | null;
  investments: Investment[];
  initialCapitalCents: number;
}

function getDetail(investment: Investment, label: string): string {
  return (
    investment.details
      .flatMap((section) => section.fields)
      .find((field) => field.label === label)?.value ?? ""
  );
}

function getNumber(value: string): number {
  const match = value.match(/-?\d+(?:[.,]\d+)?/);
  return match ? Number(match[0].replace(",", ".")) : 0;
}

function getDeterioratingInvestments(
  snapshot: SimulationSnapshot,
  investments: Investment[],
): Investment[] {
  return investments.filter((investment) => {
    const revenue = getDetail(investment, "Crescimento da receita");
    const debt = getDetail(investment, "Dívida líquida / EBITDA");
    const margin = getDetail(investment, "Margem EBITDA");
    const position = snapshot.assets.find(
      (asset) => asset.investmentId === investment.id,
    );
    if (!position || position.valueCents <= 0) return false;
    return (
      getNumber(revenue) < 0 ||
      getNumber(debt) >= 3 ||
      getNumber(margin) < 10
    );
  });
}

export function createEducationalReference(
  input: EducationalReferenceInput,
): EducationalReference {
  const {
    snapshot,
    profile,
    event,
    decision,
    reinvestment,
    investments,
    initialCapitalCents,
  } = input;
  const declinePercent =
    initialCapitalCents > 0
      ? ((snapshot.portfolioValueCents - initialCapitalCents) /
          initialCapitalCents) *
        100
      : 0;
  const cashPercent =
    snapshot.portfolioValueCents > 0
      ? (snapshot.cashCents / snapshot.portfolioValueCents) * 100
      : 0;
  const maxConcentration = snapshot.assets.reduce((maximum, asset) => {
    const concentration =
      snapshot.portfolioValueCents > 0
        ? (asset.valueCents / snapshot.portfolioValueCents) * 100
        : 0;
    return Math.max(maximum, concentration);
  }, 0);
  const deteriorating = getDeterioratingInvestments(snapshot, investments);
  const decisionType = decision?.type;

  const contextSummary =
    `${event ? `Cenário registrado: ${event.title}. ` : "Período sem evento econômico registrado. "}` +
    `Patrimônio de ${formatCurrencyFromCents(snapshot.portfolioValueCents)}, ` +
    `${declinePercent >= 0 ? "variação acumulada positiva" : "queda acumulada"} de ` +
    `${formatPercentage(Math.abs(declinePercent))}. ` +
    `Caixa de ${formatCurrencyFromCents(snapshot.cashCents)} ` +
    `(${formatPercentage(cashPercent)}) e rendimentos disponíveis de ` +
    `${formatCurrencyFromCents(snapshot.availableIncomeCents)}.`;

  let referenceText =
    "Uma abordagem de referência seria analisar separadamente liquidez, concentração e os sinais financeiros já disponíveis antes de alterar a carteira.";

  if (declinePercent <= -15 && cashPercent >= 10) {
    referenceText =
      "Com a queda de mercado observada e caixa disponível, uma alternativa seria distinguir ativos cujo preço caiu sem deterioração proporcional dos fundamentos e considerar aportes graduais, sem presumir que o movimento futuro seria favorável.";
  } else if (deteriorating.length > 0 && (decisionType === "BUY" || reinvestment?.reinvestedCents)) {
    referenceText =
      "Quando há sinais observáveis de deterioração, como queda de receita, margens menores ou dívida elevada, uma conduta de referência seria avaliar capacidade de pagamento, geração de caixa e possibilidade de recuperação antes de aumentar a posição.";
  } else if (declinePercent <= -15 && (decisionType === "SELL" || decisionType === "REBALANCE")) {
    referenceText =
      "Uma alternativa seria verificar posição por posição, evitando associar automaticamente uma queda generalizada a deterioração equivalente dos fundamentos de todos os ativos.";
  } else if (decisionType === "HOLD" && cashPercent >= 10) {
    referenceText =
      "Manter posições preservou liquidez no momento. Outra conduta possível seria analisar ativos com fundamentos estáveis e preços pressionados, sem considerar essa escolha como uma garantia de aproveitamento da queda.";
  } else if (reinvestment?.reinvestedCents) {
    referenceText =
      "Reinvestir rendimentos exige observar limites de concentração e a capacidade de absorver oscilações dos ativos escolhidos. Uma abordagem de referência seria distribuir gradualmente e manter liquidez compatível com o horizonte.";
  }

  const dimensions: EducationalDimension[] = [];
  dimensions.push({
    label: "Diversificação",
    level: maxConcentration >= 25 ? "Maior exposição" : maxConcentration >= 20 ? "Atenção" : "Coerente",
    detail:
      maxConcentration >= 20
        ? `A maior concentração observada foi de ${formatPercentage(maxConcentration)} em uma posição.`
        : "Não foi observada uma concentração individual acima do limite educacional usado na análise.",
  });
  dimensions.push({
    label: "Liquidez",
    level: cashPercent >= 15 ? "Coerente" : cashPercent >= 5 ? "Atenção" : "Maior exposição",
    detail:
      cashPercent >= 5
        ? `Havia ${formatPercentage(cashPercent)} do patrimônio em caixa disponível.`
        : "O caixa representava uma parcela reduzida do patrimônio neste período.",
  });
  dimensions.push({
    label: "Gestão de risco",
    level: deteriorating.length > 0 ? "Atenção" : "Coerente",
    detail:
      deteriorating.length > 0
        ? "Algumas posições apresentavam sinais financeiros observáveis que mereciam revisão individual."
        : "Não foram observados sinais financeiros deteriorados suficientes na composição apresentada.",
  });
  dimensions.push({
    label: "Concentração",
    level: maxConcentration >= 25 ? "Maior exposição" : maxConcentration >= 20 ? "Atenção" : "Coerente",
    detail: `A posição individual máxima representava ${formatPercentage(maxConcentration)} da carteira.`,
  });
  dimensions.push({
    label: "Coerência com o perfil",
    level: profile === "conservador" && cashPercent < 5 ? "Atenção" : "Coerente",
    detail:
      profile === "conservador"
        ? "A referência considerou liquidez e preservação de capital como prioridades relevantes."
        : profile === "moderado"
          ? "A referência equilibrada considerou risco, liquidez e diversificação."
          : "A referência considerou tolerância a oscilações, sem desconsiderar concentração e solvência.",
  });
  dimensions.push({
    label: "Análise de fundamentos",
    level: deteriorating.length > 0 ? "Atenção" : "Coerente",
    detail:
      deteriorating.length > 0
        ? "Os indicadores disponíveis incluíam sinais que poderiam ser analisados antes de uma nova alocação."
        : "Não havia sinais fundamentais suficientes para indicar uma alteração específica na análise.",
  });

  let cautionText =
    "As informações foram limitadas ao snapshot deste período. Não houve consulta a patrimônios ou estados posteriores.";
  if (deteriorating.length > 0) {
    cautionText =
      "Os sinais observados indicavam pontos que poderiam ser analisados. Não é possível inferir retroativamente qual resultado futuro ocorreria.";
  }

  return {
    contextSummary,
    referenceText,
    cautionText,
    dimensions,
  };
}
