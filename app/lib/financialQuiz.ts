export interface FinancialQuizQuestion {
  id: string;
  topic: string;
  prompt: string;
  options: Array<{ id: string; text: string }>;
  correctOptionId: string;
  explanation: string;
}

export const FINANCIAL_QUIZ_QUESTIONS: FinancialQuizQuestion[] = [
  {
    id: "diversification",
    topic: "Diversificação",
    prompt: "Qual é uma das principais vantagens de diversificar uma carteira?",
    options: [
      { id: "a", text: "Eliminar completamente qualquer possibilidade de perda." },
      { id: "b", text: "Distribuir a exposição entre diferentes investimentos." },
      { id: "c", text: "Garantir o maior retorno do mercado." },
      { id: "d", text: "Evitar acompanhar os investimentos." },
    ],
    correctOptionId: "b",
    explanation:
      "Diversificar distribui a exposição entre ativos diferentes. Isso pode reduzir o impacto de um problema isolado, mas não elimina todos os riscos.",
  },
  {
    id: "risk-return",
    topic: "Risco",
    prompt: "Em geral, o que significa um investimento com maior risco?",
    options: [
      { id: "a", text: "Que ele sempre renderá mais." },
      { id: "b", text: "Que seu resultado é garantido." },
      { id: "c", text: "Que há mais incerteza sobre seus resultados." },
      { id: "d", text: "Que não pode perder valor." },
    ],
    correctOptionId: "c",
    explanation:
      "Mais risco representa maior incerteza e possibilidade de oscilações ou perdas. Não é uma garantia de retorno maior.",
  },
  {
    id: "compound-interest",
    topic: "Juros compostos",
    prompt: "Como funcionam os juros compostos ao longo do tempo?",
    options: [
      { id: "a", text: "Os juros podem incidir sobre o valor inicial e os juros acumulados." },
      { id: "b", text: "O rendimento é sempre igual em reais a cada período." },
      { id: "c", text: "O saldo nunca pode diminuir." },
      { id: "d", text: "Só existem em investimentos de renda variável." },
    ],
    correctOptionId: "a",
    explanation:
      "Nos juros compostos, os rendimentos acumulados também podem gerar novos rendimentos, criando um efeito cumulativo ao longo do tempo.",
  },
  {
    id: "inflation",
    topic: "Inflação",
    prompt: "O que pode acontecer com o poder de compra quando os preços sobem?",
    options: [
      { id: "a", text: "Ele sempre aumenta." },
      { id: "b", text: "A mesma quantia pode comprar menos produtos e serviços." },
      { id: "c", text: "Nada muda para quem guarda dinheiro." },
      { id: "d", text: "Todos os investimentos passam a render mais que a inflação." },
    ],
    correctOptionId: "b",
    explanation:
      "Quando os preços sobem e o dinheiro não acompanha esse aumento, a mesma quantia compra menos. Isso é perda de poder de compra.",
  },
  {
    id: "fixed-income",
    topic: "Renda fixa",
    prompt: "O que a expressão “renda fixa” descreve melhor?",
    options: [
      { id: "a", text: "Um investimento cujo preço nunca oscila." },
      { id: "b", text: "Uma modalidade com regras de remuneração definidas, embora o valor possa variar." },
      { id: "c", text: "Um retorno sempre superior à inflação." },
      { id: "d", text: "Um investimento sem riscos." },
    ],
    correctOptionId: "b",
    explanation:
      "Renda fixa tem regras de remuneração conhecidas ou vinculadas a um índice. Isso não significa preço estável, ausência de risco ou ganho garantido.",
  },
  {
    id: "liquidity",
    topic: "Liquidez",
    prompt: "O que significa dizer que um investimento tem alta liquidez?",
    options: [
      { id: "a", text: "Que seu valor nunca muda." },
      { id: "b", text: "Que ele não tem custos ou impostos." },
      { id: "c", text: "Que tende a ser convertido em dinheiro com mais facilidade." },
      { id: "d", text: "Que sua rentabilidade é sempre alta." },
    ],
    correctOptionId: "c",
    explanation:
      "Liquidez é a facilidade e rapidez para transformar um investimento em dinheiro, respeitando as regras de resgate.",
  },
  {
    id: "volatility",
    topic: "Volatilidade",
    prompt: "O que a volatilidade de um ativo procura indicar?",
    options: [
      { id: "a", text: "O quanto o preço costuma oscilar." },
      { id: "b", text: "O lucro garantido no próximo ano." },
      { id: "c", text: "O prazo obrigatório de resgate." },
      { id: "d", text: "A quantidade de impostos pagos." },
    ],
    correctOptionId: "a",
    explanation:
      "Volatilidade descreve a intensidade das oscilações de preço. Ela não prevê a direção nem garante o retorno futuro.",
  },
  {
    id: "selic",
    topic: "Juros",
    prompt: "Qual é uma influência da taxa Selic na economia?",
    options: [
      { id: "a", text: "Define o preço futuro de todas as ações." },
      { id: "b", text: "Influencia taxas de crédito e referências de juros." },
      { id: "c", text: "Elimina a inflação automaticamente." },
      { id: "d", text: "Garante o rendimento de qualquer investimento." },
    ],
    correctOptionId: "b",
    explanation:
      "A Selic é a taxa básica de juros do Brasil e influencia o custo do crédito e outras taxas da economia.",
  },
  {
    id: "time-horizon",
    topic: "Planejamento",
    prompt: "Por que o prazo de um objetivo importa ao escolher investimentos?",
    options: [
      { id: "a", text: "Porque todo objetivo de longo prazo exige ações." },
      { id: "b", text: "Porque o prazo ajuda a avaliar liquidez e oscilações que se pode tolerar." },
      { id: "c", text: "Porque objetivos curtos não precisam de planejamento." },
      { id: "d", text: "Porque o prazo elimina riscos." },
    ],
    correctOptionId: "b",
    explanation:
      "O prazo ajuda a escolher investimentos compatíveis com quando o dinheiro será necessário e com a capacidade de lidar com oscilações.",
  },
  {
    id: "past-performance",
    topic: "Análise",
    prompt: "O que o desempenho passado de um investimento permite concluir?",
    options: [
      { id: "a", text: "Que o mesmo resultado se repetirá." },
      { id: "b", text: "Que não é necessário avaliar riscos." },
      { id: "c", text: "Que ele oferece informações históricas, mas não garante resultados futuros." },
      { id: "d", text: "Que o investimento é adequado para todas as pessoas." },
    ],
    correctOptionId: "c",
    explanation:
      "O histórico mostra o que aconteceu em determinado período, mas não garante que o resultado se repetirá nem que seja adequado a todos.",
  },
];

function hash(value: string): number {
  let result = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    result ^= value.charCodeAt(index);
    result = Math.imul(result, 16777619);
  }
  return result >>> 0;
}

export function getQuizOptions(question: FinancialQuizQuestion, seed: string) {
  const shuffled = [...question.options].sort((first, second) => {
    const firstHash = hash(`${seed}|${question.id}|${first.id}`);
    const secondHash = hash(`${seed}|${question.id}|${second.id}`);
    return firstHash - secondHash || first.id.localeCompare(second.id);
  });
  const initialOrder = question.options.map((option) => option.id).join("|");
  if (shuffled.map((option) => option.id).join("|") === initialOrder) {
    return [...shuffled.slice(1), shuffled[0]];
  }
  return shuffled;
}

export function calculateQuizScore(answers: Record<string, string>): number {
  const correctAnswers = FINANCIAL_QUIZ_QUESTIONS.filter(
    (question) => answers[question.id] === question.correctOptionId,
  ).length;
  return Math.round((correctAnswers / FINANCIAL_QUIZ_QUESTIONS.length) * 100);
}
