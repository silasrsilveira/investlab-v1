"use client";

import { useId, useState } from "react";
import { createPortal } from "react-dom";

export const FINANCIAL_GLOSSARY = [
  {
    id: "p-l",
    term: "P/L",
    description:
      "Compara o preço de uma ação com o lucro por ação da empresa. Ajuda a entender quanto o mercado paga por cada real de lucro, mas não avalia sozinho se uma ação está barata ou cara.",
    example:
      "Se uma ação custa R$ 20 e gera R$ 2 de lucro por ação, o P/L é 10.",
  },
  {
    id: "p-vp",
    term: "P/VP",
    description:
      "Compara o preço de mercado de um ativo com o valor contábil correspondente. É comum na análise de fundos imobiliários e empresas.",
    example:
      "P/VP de 1,2 significa que o mercado negocia o ativo por 1,2 vez seu valor patrimonial.",
  },
  {
    id: "roe",
    term: "ROE",
    description:
      "Retorno sobre o patrimônio líquido: indica quanto lucro uma empresa gerou em relação ao capital próprio.",
    example:
      "ROE de 15% indica R$ 15 de lucro para cada R$ 100 de patrimônio líquido no período analisado.",
  },
  {
    id: "ebitda",
    term: "EBITDA",
    description:
      "Uma medida aproximada do resultado das operações antes de juros, impostos, depreciação e amortização. Não é o mesmo que lucro nem fluxo de caixa.",
    example:
      "Uma empresa pode divulgar EBITDA de R$ 5 milhões e ainda ter dívidas, impostos e outros gastos a pagar.",
  },
  {
    id: "dividend-yield",
    term: "Dividend Yield",
    description:
      "Relação entre os proventos distribuídos e o preço do investimento, normalmente apresentada como porcentagem anual. O valor passado não garante pagamentos futuros.",
    example:
      "R$ 1 de provento em um ativo que custa R$ 20 corresponde a 5% nesse cálculo.",
  },
  {
    id: "cdi",
    term: "CDI",
    description:
      "Taxa de referência ligada a empréstimos de curtíssimo prazo entre instituições financeiras. Muitos investimentos de renda fixa usam o CDI como indexador.",
    example:
      "Um investimento que rende 100% do CDI acompanha essa referência antes de impostos e taxas aplicáveis.",
  },
  {
    id: "selic",
    term: "Selic",
    description:
      "Taxa básica de juros da economia brasileira, definida pelo Banco Central. Influencia o custo do crédito e outras taxas do mercado.",
    example:
      "Uma mudança na Selic pode alterar as condições de empréstimos e as referências de rentabilidade da renda fixa.",
  },
  {
    id: "ipca",
    term: "IPCA",
    description:
      "Índice oficial que acompanha a variação média dos preços de bens e serviços no Brasil; é uma medida da inflação.",
    example:
      "Se os preços sobem 4% no ano, R$ 100 passam a comprar, em média, menos do que compravam antes.",
  },
  {
    id: "liquidez",
    term: "Liquidez",
    description:
      "Facilidade e rapidez para transformar um investimento em dinheiro, considerando também as regras de resgate.",
    example:
      "Um produto com resgate diário tende a oferecer acesso ao dinheiro mais rápido que um título disponível apenas no vencimento.",
  },
  {
    id: "volatilidade",
    term: "Volatilidade",
    description:
      "Indica o quanto o preço de um ativo costuma oscilar. Oscilações maiores significam mais variação, não necessariamente retorno maior.",
    example:
      "Se um ativo alterna bastante entre altas e baixas, ele tem maior volatilidade que outro cujo preço muda pouco.",
  },
  {
    id: "vacancia",
    term: "Vacância",
    description:
      "Parcela de espaços de um imóvel ou fundo imobiliário que está desocupada ou sem gerar aluguel.",
    example:
      "Se um prédio tem 10 salas e 2 estão vazias, a vacância física é de 20%.",
  },
  {
    id: "marcacao-mercado",
    term: "Marcação a mercado",
    description:
      "Atualização do valor de um investimento conforme os preços praticados no mercado. Por isso, o valor de venda antes do vencimento pode mudar.",
    example:
      "Um título prefixado pode valer menos no mercado se as taxas de juros subirem após sua compra.",
  },
  {
    id: "come-cotas",
    term: "Come-cotas",
    description:
      "Antecipação periódica de imposto de renda em alguns fundos, feita por meio da redução da quantidade de cotas do investidor.",
    example:
      "Em vez de retirar dinheiro da conta, a cobrança pode diminuir o número de cotas que você possui no fundo.",
  },
] as const;

export type FinancialGlossaryId = (typeof FINANCIAL_GLOSSARY)[number]["id"];

function findGlossaryTerms(label: string, value = ""): FinancialGlossaryId[] {
  const text = `${label} ${value}`
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR");
  const matches: FinancialGlossaryId[] = [];

  if (/\bp\s*\/\s*l\b/.test(text)) matches.push("p-l");
  if (/\bp\s*\/\s*vp\b/.test(text)) matches.push("p-vp");
  if (/\broe\b/.test(text)) matches.push("roe");
  if (/\bebitda\b/.test(text)) matches.push("ebitda");
  if (/dividend\s*yield/.test(text)) matches.push("dividend-yield");
  if (/\bcdi\b/.test(text)) matches.push("cdi");
  if (/\bselic\b/.test(text)) matches.push("selic");
  if (/\bipca\b/.test(text)) matches.push("ipca");
  if (/\bliquidez\b/.test(text)) matches.push("liquidez");
  if (/\bvolatilidade\b/.test(text)) matches.push("volatilidade");
  if (/\bvacancia\b/.test(text)) matches.push("vacancia");
  if (/marcacao\s+a\s+mercado/.test(text)) matches.push("marcacao-mercado");
  if (/come[\s-]*cotas/.test(text)) matches.push("come-cotas");

  return matches;
}

export function GlossaryLabel({
  label,
  value,
  className,
}: {
  label: string;
  value?: string;
  className?: string;
}) {
  const matchingTerms = findGlossaryTerms(label, value);

  return (
    <span className={`inline-flex flex-wrap items-center gap-x-1 ${className ?? ""}`}>
      <span>{label}</span>
      {matchingTerms.map((termId) => (
        <GlossaryHelp key={termId} termId={termId} />
      ))}
    </span>
  );
}

export default function GlossaryHelp({
  termId,
}: {
  termId: FinancialGlossaryId;
}) {
  const [open, setOpen] = useState(false);
  const dialogId = useId();
  const entry = FINANCIAL_GLOSSARY.find((item) => item.id === termId);

  if (!entry) {
    throw new Error(`Termo de glossário desconhecido: ${termId}`);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Explicação de ${entry.term}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? dialogId : undefined}
        className="inline-flex size-[18px] shrink-0 items-center justify-center rounded-full border border-sky-300/35 text-[11px] leading-none font-semibold text-sky-200 transition hover:border-sky-200 hover:bg-sky-300/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
      >
        ?
      </button>
      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-end justify-center bg-[#020812]/70 p-3 backdrop-blur-sm sm:items-center sm:p-5"
            onClick={() => setOpen(false)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setOpen(false);
            }}
          >
            <section
              id={dialogId}
              role="dialog"
              aria-modal="true"
              aria-labelledby={`${dialogId}-title`}
              className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0a1726] p-5 shadow-2xl sm:p-6"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.16em] text-sky-300">
                    GLOSSÁRIO FINANCEIRO
                  </p>
                  <h2
                    id={`${dialogId}-title`}
                    className="mt-1 text-lg font-semibold text-white"
                  >
                    {entry.term}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={`Fechar explicação de ${entry.term}`}
                  className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-slate-400 transition hover:bg-white/[0.05] hover:text-white focus-visible:outline-2 focus-visible:outline-sky-300"
                >
                  <svg
                    viewBox="0 0 20 20"
                    fill="none"
                    className="size-4"
                    aria-hidden="true"
                  >
                    <path
                      d="m5 5 10 10M15 5 5 15"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </div>
              <p className="mt-4 text-sm leading-6 text-slate-300">
                {entry.description}
              </p>
              <div className="mt-4 rounded-xl border border-emerald-300/15 bg-emerald-300/[0.04] p-3">
                <p className="text-[10px] font-semibold tracking-wide text-emerald-200">
                  EXEMPLO PRÁTICO
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-300">
                  {entry.example}
                </p>
              </div>
              <p className="mt-4 text-[10px] leading-4 text-slate-500">
                Exemplos educativos e simplificados; não representam
                recomendação de investimento.
              </p>
            </section>
          </div>,
          document.body,
        )}
    </>
  );
}
