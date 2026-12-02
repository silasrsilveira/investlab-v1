import {
  INVESTMENT_SUBCATEGORIES,
  type InvestmentMacroCategoryId,
} from "../lib/investment-categories";
import type {
  Investment,
  InvestmentMetric,
} from "../types/investment";

type InvestmentSeed = Omit<Investment, "summary" | "details" | "hasLiquidity"> & {
  hasLiquidity?: boolean;
};

type SeedRow = readonly [
  code: string,
  name: string,
  price: number,
  sector?: string,
  instrumentType?: string,
  hasLiquidity?: boolean,
];

function seeds(
  macroCategory: InvestmentMacroCategoryId,
  subcategory: InvestmentSeed["subcategory"],
  rows: readonly SeedRow[],
): InvestmentSeed[] {
  return rows.map(([code, name, price, sector, instrumentType, hasLiquidity]) => ({
    id: code.toLowerCase(),
    code,
    name,
    macroCategory,
    subcategory,
    instrumentType,
    price,
    sector,
    hasLiquidity,
  }));
}

const fixedIncomeSeeds = [
  ...seeds("fixedIncome", INVESTMENT_SUBCATEGORIES.treasuryDirect, [
    ["TD-FIC-31", "Tesouro Horizonte 2031", 1248.35, undefined, undefined, true],
    ["TD-IPC-35", "Tesouro Caminhos 2035", 2876.1, undefined, undefined, false],
    ["TD-PRE-29", "Tesouro Aurora 2029", 963.42, undefined, undefined, true],
    ["TD-SOL-27", "Tesouro Solário 2027", 1104.18, undefined, undefined, true],
    ["TD-IPB-38", "Tesouro Íptero 2038", 3521.6, undefined, undefined, false],
  ]),
  ...seeds("fixedIncome", INVESTMENT_SUBCATEGORIES.cdb, [
    ["CDB-NVA-27", "CDB Nuvem Azul 2027", 1000, undefined, undefined, true],
    ["CDB-ORB-30", "CDB Órbita 2030", 1000, undefined, undefined, false],
    ["CDB-VIA-28", "CDB Via Serena 2028", 1000, undefined, undefined, true],
    ["CDB-ANT-29", "CDB Antares 2029", 1000, undefined, undefined, true],
    ["CDB-BRZ-31", "CDB Brasília Serena 2031", 1000, undefined, undefined, false],
    ["CDB-CIR-26", "CDB Círculo 2026", 1000, undefined, undefined, true],
    ["CDB-VAL-33", "CDB Vale Leste 2033", 1000, undefined, undefined, false],
  ]),
  ...seeds("fixedIncome", INVESTMENT_SUBCATEGORIES.lciAndLca, [
    ["LCI-ALV-28", "LCI Alvorada 2028", 1000, undefined, "LCI", false],
    ["LCI-CER-30", "LCI Cerrado 2030", 1000, undefined, "LCI", true],
    ["LCI-NOR-32", "LCI Norte Sereno 2032", 1000, undefined, "LCI", false],
    ["LCI-PRA-34", "LCI Prata Clara 2034", 1000, undefined, "LCI", true],
    ["LCA-VER-29", "LCA Vereda 2029", 1000, undefined, "LCA", false],
    ["LCA-SOL-31", "LCA Sol Nascente 2031", 1000, undefined, "LCA", true],
    ["LCA-FLOR-33", "LCA Flor do Campo 2033", 1000, undefined, "LCA", false],
    ["LCA-VAL-35", "LCA Vale Azul 2035", 1000, undefined, "LCA", true],
  ]),
  ...seeds("fixedIncome", INVESTMENT_SUBCATEGORIES.savings, [
    ["POU-SIM-01", "Poupança Simulada", 1, undefined, undefined, true],
  ]),
  ...seeds("fixedIncome", INVESTMENT_SUBCATEGORIES.privateCredit, [
    ["LC-RIO-28", "Letra Comercial Rio Claro 2028", 1000, undefined, "LC", false],
    ["LC-EST-29", "Letra Comercial Estação 2029", 1000, undefined, "LC", false],
    ["LC-MAR-31", "Letra Comercial Maré Lenta 2031", 1000, undefined, "LC", false],
    ["LF-ALT-32", "Letra Financeira Altitude 2032", 1000, undefined, "LF", false],
    ["LF-PLN-34", "Letra Financeira Planalto 2034", 1000, undefined, "LF", false],
    ["LF-NVA-36", "Letra Financeira Nova Estrada 2036", 1000, undefined, "LF", false],
    ["CRI-MAR-30", "CRI Maré Alta 2030", 1000, undefined, "CRI", false],
    ["CRI-VAL-33", "CRI Vale Sereno 2033", 1000, undefined, "CRI", false],
    ["CRI-LUM-28", "CRI Lumen Fictício 2028", 1000, undefined, "CRI", false],
    ["CRI-PRA-35", "CRI Prados Reais 2035", 1000, undefined, "CRI", false],
    ["CRA-TOR-29", "CRA Terra Dourada 2029", 1000, undefined, "CRA", false],
    ["CRA-CAM-31", "CRA Campo Vivo 2031", 1000, undefined, "CRA", false],
    ["CRA-ALA-33", "CRA Alameda Verde 2033", 1000, undefined, "CRA", false],
    ["CRA-SAF-36", "CRA Safra Clara 2036", 1000, undefined, "CRA", false],
    ["DEB-ARC-30", "Debênture Arco Norte 2030", 1000, undefined, "Debêntures", false],
    ["DEB-BRI-32", "Debênture Brisa Sul 2032", 1000, undefined, "Debêntures", false],
    ["DEB-LUM-35", "Debênture Lume Central 2035", 1000, undefined, "Debêntures", false],
    ["DEB-NOR-27", "Debênture Norte Vivo 2027", 1000, undefined, "Debêntures", false],
    ["DEB-ORI-34", "Debênture Oriente 2034", 1000, undefined, "Debêntures", false],
    ["DEB-PON-38", "Debênture Ponte Azul 2038", 1000, undefined, "Debêntures", false],
  ]),
];

const variableIncomeSeeds = [
  ...seeds("variableIncome", INVESTMENT_SUBCATEGORIES.stocks, [
    ["AURR3", "Aurora Energia", 28.4, "Energia"],
    ["BRVL3", "Bravura Alimentos", 17.82, "Alimentos"],
    ["CINT3", "Cintila Tecnologia", 42.15, "Tecnologia"],
    ["DORA3", "Dorama Logística", 12.63, "Logística"],
    ["ELVA3", "Elvara Saúde", 36.7, "Saúde"],
    ["FARO3", "Farol do Campo", 23.91, "Agronegócio"],
    ["GUME3", "Gume Materiais", 9.84, "Materiais"],
    ["HUMA3", "Humana Educação", 31.26, "Educação"],
    ["VITA3", "Vitale Saúde", 55.48, "Saúde"],
    ["PORT3", "Porto Áureo", 14.36, "Construção"],
    ["FINA3", "Finanza Serviços", 38.92, "Serviços financeiros"],
    ["TELA3", "Tela Conectiva", 21.74, "Telecomunicações"],
    ["MINA3", "Mina Leste", 47.63, "Mineração fictícia"],
    ["TRIL3", "Trilha Transportes", 19.28, "Transporte"],
    ["SANA3", "Sanara Água", 33.57, "Saneamento"],
    ["NOVA3", "Nova Safra", 16.44, "Agronegócio"],
    ["INDU3", "Indústria Serena", 26.82, "Indústria"],
    ["VARE3", "Varejo Horizonte", 11.95, "Varejo"],
    ["MOVA3", "Mova Engenharia", 8.71, "Construção"],
    ["ORBE3", "Orbe Serviços", 29.15, "Serviços"],
  ]),
  ...seeds("variableIncome", INVESTMENT_SUBCATEGORIES.realEstateFunds, [
    ["FII-ALTO11", "Fundo Altos do Vale", 96.4, "Logística"],
    ["FII-BRISA11", "Fundo Brisa Urbana", 104.22, "Lajes corporativas"],
    ["FII-CEDRO11", "Fundo Cedro Vivo", 88.75, "Shoppings"],
    ["FII-DUNA11", "Fundo Dunas Comerciais", 112.6, "Renda urbana"],
    ["FII-ESTA11", "Fundo Estação Central", 91.3, "Logística"],
    ["FII-FONTE11", "Fundo Fonte Clara", 102.84, "Híbrido"],
    ["FII-LAGO11", "Fundo Lago Azul", 73.25, "Residencial"],
    ["FII-MONT11", "Fundo Monte Verde", 119.4, "Agronegócio imobiliário"],
    ["FII-NOVA11", "Fundo Nova Praça", 64.91, "Varejo"],
    ["FII-PRAIA11", "Fundo Praia Norte", 81.72, "Hospitalar"],
    ["FII-RIO11", "Fundo Rio Vivo", 94.38, "Galpões"],
    ["FII-SERRA11", "Fundo Serra Central", 107.18, "Híbrido"],
  ]),
  ...seeds("variableIncome", INVESTMENT_SUBCATEGORIES.etfs, [
    ["ETF-BASE11", "Índice Base Ampla", 113.72, "Mercado amplo"],
    ["ETF-CRES11", "Índice Crescer", 87.6, "Empresas em expansão"],
    ["ETF-ENER11", "Índice Energia Futura", 126.48, "Energia"],
    ["ETF-MIST11", "Índice Mistura Global", 98.35, "Diversificado"],
    ["ETF-AGRO11", "Índice Agro Futuro", 92.18, "Agronegócio"],
    ["ETF-INFRA11", "Índice Infraestrutura", 78.64, "Infraestrutura"],
    ["ETF-TELC11", "Índice Telecom", 69.27, "Telecomunicações"],
    ["ETF-TEC11", "Índice Tecnologia", 134.52, "Tecnologia"],
  ]),
  ...seeds("variableIncome", INVESTMENT_SUBCATEGORIES.bdrs, [
    ["BDR-ALTA34", "Norte Digital BDR", 43.18, "Tecnologia"],
    ["BDR-BELA34", "Vale Lunar BDR", 71.9, "Consumo"],
    ["BDR-CORA34", "Cora Biociências BDR", 56.44, "Saúde"],
    ["BDR-DORA34", "Dorama Sistemas BDR", 32.67, "Tecnologia"],
    ["BDR-FOGO34", "Fogo Digital BDR", 48.22, "Energia"],
    ["BDR-GIGA34", "Gigante Verde BDR", 83.15, "Indústria"],
    ["BDR-HALO34", "Halo Comércio BDR", 27.36, "Varejo"],
    ["BDR-JADE34", "Jade Educação BDR", 62.08, "Educação"],
  ]),
];

const fundsAndAlternativeSeeds = [
  ...seeds("fundsAndAlternatives", INVESTMENT_SUBCATEGORIES.investmentFunds, [
    ["FUN-ATMO", "Fundo Atmosfera", 128.45, "Multimercado"],
    ["FUN-BOSQ", "Fundo Bosque", 97.82, "Ações"],
    ["FUN-CORR", "Fundo Correnteza", 112.3, "Renda fixa"],
    ["FUN-DUNA", "Fundo Dunas", 104.68, "Cambial"],
    ["FUN-ESTR", "Fundo Estrato", 91.15, "Multimercado"],
    ["FUN-FARO", "Fundo Farol", 73.42, "Infraestrutura"],
    ["FUN-GIRO", "Fundo Giro", 118.26, "Ações"],
    ["FUN-HARM", "Fundo Harmonia", 102.71, "Balanceado"],
    ["FUN-LUME", "Fundo Lumen", 89.34, "Crédito"],
    ["FUN-MAPA", "Fundo Mapa", 96.58, "Global"],
  ]),
  ...seeds("fundsAndAlternatives", INVESTMENT_SUBCATEGORIES.privatePension, [
    ["PRE-ALVA", "Plano Alvorada", 1, "Previdência aberta"],
    ["PRE-BRUM", "Plano Bruma", 1, "Previdência aberta"],
    ["PRE-CEDR", "Plano Cedro", 1, "Previdência aberta"],
    ["PRE-DORA", "Plano Dourado", 1, "Previdência aberta"],
    ["PRE-ELVA", "Plano Elvara", 1, "Previdência aberta"],
    ["PRE-FARO", "Plano Farol", 1, "Previdência aberta"],
  ]),
  ...seeds("fundsAndAlternatives", INVESTMENT_SUBCATEGORIES.cryptocurrencies, [
    ["CRIP-AURI", "Auri", 18.42, "Projeto descentralizado"],
    ["CRIP-BORA", "Bora", 3.76, "Rede de contratos"],
    ["CRIP-CIRA", "Cira", 126.8, "Protocolo de dados"],
    ["CRIP-DOMO", "Domo", 0.84, "Rede de pagamentos"],
    ["CRIP-ELIO", "Élio", 42.16, "Protocolo de registro"],
    ["CRIP-FAVA", "Fava", 7.92, "Infraestrutura digital"],
    ["CRIP-GALO", "Galo", 0.013, "Comunidade simulada"],
    ["CRIP-HERA", "Hera", 234.18, "Protocolo ambiental"],
  ]),
  ...seeds("fundsAndAlternatives", INVESTMENT_SUBCATEGORIES.realEstate, [
    ["IMV-ALTO", "Residencial Alto do Lago", 385000, "Vila das Fontes"],
    ["IMV-BELA", "Sala Bela Aurora", 248000, "Jardim das Nuvens"],
    ["IMV-CORA", "Casa Cora do Vale", 512000, "Costa Serena"],
    ["IMV-DUNA", "Loja Dunas do Centro", 319000, "Porto das Pedras"],
    ["IMV-ESTA", "Galpão Estação Sul", 446000, "Distrito Industrial Fictício"],
    ["IMV-FONTE", "Clínica Fonte Viva", 625000, "Vale da Saúde"],
  ]),
];

const allSeeds = [
  ...fixedIncomeSeeds,
  ...variableIncomeSeeds,
  ...fundsAndAlternativeSeeds,
];

const currency = (value: number) =>
  value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 2,
  });
const decimal = (value: number, digits = 1) =>
  value.toLocaleString("pt-BR", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
const percent = (value: number) => `${decimal(value)}%`;

function detailsFor(seed: InvestmentSeed, index: number) {
  const n = index + 1;
  const price = seed.price;

  if (seed.subcategory === INVESTMENT_SUBCATEGORIES.stocks) {
    const revenue = 420 + n * 173.4;
    const netIncome = 26 + n * 12.7;
    const history: InvestmentMetric[] = Array.from({ length: 5 }, (_, i) => {
      const year = 2021 + i;
      const factor = 0.82 + i * 0.06 + n * 0.008;
      return {
        label: String(year),
        value: `Receita ${currency(revenue * factor)} mi · Lucro ${currency(netIncome * factor)} mi`,
      };
    });
    const pl = 5.2 + ((n * 17) % 181) / 10;
    const pvp = 0.7 + ((n * 13) % 131) / 100;
    const dy = 0.6 + ((n * 29) % 91) / 10;
    return {
      summary: [
        { label: "P/L", value: decimal(pl) },
        { label: "P/VP", value: decimal(pvp, 2) },
        { label: "DY", value: percent(dy) },
      ],
      details: [
        {
          title: "Indicadores da empresa",
          fields: [
            { label: "Preço", value: currency(price) },
            { label: "Setor", value: seed.sector ?? "Não informado" },
            { label: "Receita", value: `${currency(revenue)} mi` },
            { label: "Crescimento da receita", value: percent(-4 + ((n * 19) % 231) / 10) },
            { label: "EBITDA", value: `${currency(revenue * (0.12 + (n % 7) * 0.025))} mi` },
            { label: "Margem EBITDA", value: percent(12 + ((n * 7) % 251) / 10) },
            { label: "Lucro líquido", value: `${currency(netIncome)} mi` },
            { label: "Margem líquida", value: percent(-2 + ((n * 11) % 181) / 10) },
            { label: "Dívida líquida", value: `${currency(80 + n * 64.3)} mi` },
            { label: "Dívida líquida / EBITDA", value: `${decimal(((n * 13) % 39) / 10, 2)}x` },
            { label: "ROE", value: percent(-3 + ((n * 23) % 321) / 10) },
            { label: "P/L", value: decimal(pl) },
            { label: "P/VP", value: decimal(pvp, 2) },
            { label: "Dividend Yield", value: percent(dy) },
          ],
        },
        { title: "Histórico fictício de resultados · 5 anos", fields: history },
      ],
    };
  }

  if (seed.subcategory === INVESTMENT_SUBCATEGORIES.realEstateFunds) {
    const history = Array.from({ length: 5 }, (_, i) => ({
      label: String(2021 + i),
      value: `${currency(0.42 + ((n * 7 + i * 3) % 50) / 100)} por cota`,
    }));
    return {
      summary: [
        { label: "P/VP", value: decimal(0.72 + ((n * 23) % 91) / 100, 2) },
        { label: "DY", value: percent(5.1 + ((n * 17) % 101) / 10) },
        { label: "Segmento", value: seed.sector ?? "Imobiliário" },
      ],
      details: [
        {
          title: "Indicadores do fundo",
          fields: [
            { label: "Preço da cota", value: currency(price) },
            { label: "Valor patrimonial", value: currency(price * (0.82 + (n % 8) * 0.09)) },
            { label: "P/VP", value: decimal(0.72 + ((n * 23) % 91) / 100, 2) },
            { label: "Dividend Yield", value: percent(5.1 + ((n * 17) % 101) / 10) },
            { label: "Segmento", value: seed.sector ?? "Imobiliário" },
            { label: "Vacância física", value: percent((n * 7) % 187 / 10) },
            { label: "Vacância financeira", value: percent((n * 11) % 213 / 10) },
            { label: "Número de imóveis", value: String(3 + (n * 7) % 42) },
            { label: "Número de inquilinos", value: String(5 + (n * 9) % 81) },
            { label: "Maior concentração por inquilino", value: percent(8 + (n * 13) % 431 / 10) },
            { label: "Endividamento", value: percent((n * 19) % 356 / 10) },
          ],
        },
        { title: "Histórico fictício de rendimentos", fields: history },
      ],
    };
  }

  if (seed.macroCategory === "fixedIncome") {
    const isSavings = seed.subcategory === INVESTMENT_SUBCATEGORIES.savings;
    const rates = ["CDI + 0,25%", "IPCA + 4,1%", "Prefixado 10,2%", "CDI 96%"];
    return {
      summary: [
        { label: "Rentabilidade", value: isSavings ? "Regra simulada" : rates[n % rates.length] },
        { label: "Vencimento", value: isSavings ? "Sem vencimento" : `15/0${(n % 8) + 1}/20${27 + (n % 9)}` },
        { label: "Liquidez", value: seed.hasLiquidity ? "Diária" : "No vencimento" },
      ],
      details: [
        {
          title: "Características da aplicação",
          fields: [
            { label: "Emissor fictício", value: `Emissor Simulado ${seed.name.split(" ").slice(-1)[0]}` },
            { label: "Rentabilidade", value: isSavings ? "Regra fictícia da poupança simulada" : rates[n % rates.length] },
            { label: "Indexador", value: ["CDI", "IPCA", "Prefixado", "TR simulada"][n % 4] },
            { label: "Vencimento", value: isSavings ? "Sem vencimento" : `15/0${(n % 8) + 1}/20${27 + (n % 9)}` },
            { label: "Liquidez", value: seed.hasLiquidity ? "Diária" : "No vencimento" },
            { label: "Carência", value: seed.hasLiquidity ? "Sem carência" : `${30 + (n * 17) % 540} dias` },
            { label: "Valor mínimo", value: currency(isSavings ? 1 : 100 + (n * 75) % 1900) },
            { label: "Tributação", value: seed.subcategory === INVESTMENT_SUBCATEGORIES.lciAndLca ? "Isento na simulação" : "Tabela regressiva simulada" },
            { label: "Garantia fictícia da simulação", value: ["Cobertura simulada A", "Cobertura simulada B", "Sem cobertura adicional"][n % 3] },
          ],
        },
      ],
    };
  }

  if (seed.subcategory === INVESTMENT_SUBCATEGORIES.investmentFunds) {
    return {
      summary: [
        { label: "Categoria", value: seed.sector ?? "Fundo" },
        { label: "Taxa adm.", value: percent(0.35 + (n * 13) % 190 / 100) },
        { label: "Resgate", value: `${1 + (n * 3) % 18} dias` },
      ],
      details: [
        {
          title: "Características do fundo",
          fields: [
            { label: "Categoria", value: seed.sector ?? "Fundo" },
            { label: "Patrimônio", value: `${currency(18 + n * 27.3)} mi` },
            { label: "Taxa de administração", value: percent(0.35 + (n * 13) % 190 / 100) },
            { label: "Taxa de performance", value: n % 2 ? "20% do excedente simulado" : "Não prevista" },
            { label: "Rentabilidade histórica fictícia", value: `${percent(-2 + (n * 17) % 243 / 10)} em 12 meses` },
            { label: "Volatilidade", value: percent(2 + (n * 23) % 351 / 10) },
            { label: "Prazo de resgate", value: `${1 + (n * 3) % 18} dias` },
          ],
        },
      ],
    };
  }

  if (seed.subcategory === INVESTMENT_SUBCATEGORIES.privatePension) {
    return {
      summary: [
        { label: "Tipo", value: n % 2 ? "PGBL simulado" : "VGBL simulado" },
        { label: "Taxa adm.", value: percent(0.4 + (n * 11) % 211 / 100) },
        { label: "Carregamento", value: percent((n * 7) % 31 / 10) },
      ],
      details: [
        {
          title: "Características do plano",
          fields: [
            { label: "Tipo", value: n % 2 ? "PGBL simulado" : "VGBL simulado" },
            { label: "Tributação", value: n % 2 ? "Progressiva simulada" : "Regressiva simulada" },
            { label: "Taxa de administração", value: percent(0.4 + (n * 11) % 211 / 100) },
            { label: "Taxa de carregamento", value: percent((n * 7) % 31 / 10) },
            { label: "Composição da carteira", value: ["Renda fixa e caixa", "Índices e renda fixa", "Multimercado simulado", "Renda fixa e ativos diversos"][n % 4] },
            { label: "Rentabilidade histórica fictícia", value: `${percent(-1 + (n * 19) % 221 / 10)} em 12 meses` },
          ],
        },
      ],
    };
  }

  if (seed.subcategory === INVESTMENT_SUBCATEGORIES.cryptocurrencies) {
    const history = Array.from({ length: 5 }, (_, i) => ({
      label: `M-${4 - i}`,
      value: currency(price * (0.65 + ((n * 17 + i * 13) % 81) / 100)),
    }));
    return {
      summary: [
        { label: "Variação 12m", value: percent(-38 + (n * 29) % 911 / 10) },
        { label: "Volatilidade", value: percent(22 + (n * 31) % 561 / 10) },
        { label: "Capitalização", value: `${currency(8 + n * 13.7)} mi` },
      ],
      details: [
        {
          title: "Informações do projeto",
          fields: [
            { label: "Projeto fictício", value: `${seed.name} · Rede Simulada ${n}` },
            { label: "Preço fictício", value: currency(price) },
            { label: "Variação histórica fictícia", value: `${percent(-38 + (n * 29) % 911 / 10)} em 12 meses` },
            { label: "Volatilidade", value: percent(22 + (n * 31) % 561 / 10) },
            { label: "Capitalização fictícia", value: `${currency(8 + n * 13.7)} mi` },
          ],
        },
        { title: "Histórico fictício de preço", fields: history },
      ],
    };
  }

  const history = Array.from({ length: 5 }, (_, i) => ({
    label: String(2021 + i),
    value: percent(-1 + (n * 13 + i * 7) % 182 / 10),
  }));
  return {
    summary: [
      { label: "Aluguel mensal", value: currency(1200 + n * 375) },
      { label: "Ocupação", value: percent(68 + (n * 7) % 311 / 10) },
      { label: "Tipo", value: seed.sector ?? "Imóvel" },
    ],
    details: [
      {
        title: "Características do imóvel",
        fields: [
          { label: "Tipo", value: seed.sector ?? "Imóvel" },
          { label: "Valor", value: currency(price) },
          { label: "Localização fictícia", value: seed.sector ?? "Distrito Simulado" },
          { label: "Aluguel mensal", value: currency(1200 + n * 375) },
          { label: "Taxa de ocupação", value: percent(68 + (n * 7) % 311 / 10) },
          { label: "Custos", value: `${currency(340 + n * 93)} mensais` },
          { label: "Valorização histórica fictícia", value: `${percent(-1 + (n * 13) % 182 / 10)} em 12 meses` },
        ],
      },
      { title: "Histórico fictício de valorização", fields: history },
    ],
  };
}

export const INVESTMENTS: Investment[] = allSeeds.map((seed, index) => {
  const generated = detailsFor(seed, index);
  const n = index + 1;
  const subcategory = seed.subcategory;
  const isFixed = seed.macroCategory === "fixedIncome";
  const isStocks = subcategory === INVESTMENT_SUBCATEGORIES.stocks;
  const isFunds = subcategory === INVESTMENT_SUBCATEGORIES.realEstateFunds;
  const isCrypto = subcategory === INVESTMENT_SUBCATEGORIES.cryptocurrencies;
  const internalCharacteristics = {
    volatility: isCrypto
      ? 0.72 + (n % 5) * 0.04
      : isStocks
        ? 0.35 + (n % 7) * 0.06
        : isFunds
          ? 0.28 + (n % 5) * 0.05
          : isFixed
            ? 0.08 + (n % 4) * 0.04
            : 0.18 + (n % 6) * 0.04,
    interestRateSensitivity: isFixed ? 0.35 + (n % 6) * 0.09 : isStocks ? 0.18 + (n % 5) * 0.06 : 0.3,
    inflationSensitivity: isStocks ? 0.25 + (n % 6) * 0.08 : isFixed ? 0.45 : 0.35,
    economicGrowthSensitivity: isStocks ? 0.35 + (n % 7) * 0.07 : isFunds ? 0.45 : 0.28,
    marketSentimentSensitivity: isCrypto ? 0.9 : isStocks ? 0.45 + (n % 5) * 0.08 : 0.35,
    liquiditySensitivity: seed.hasLiquidity === false ? 0.55 + (n % 4) * 0.08 : 0.18,
    creditRiskSensitivity: isFixed ? 0.22 + (n % 7) * 0.08 : 0.12,
    governanceRisk: isStocks ? 0.12 + (n % 8) * 0.05 : isCrypto ? 0.5 + (n % 4) * 0.08 : 0.18,
    sectorRisk: 0.15 + (n % 7) * 0.07,
    incomeStability: isFixed ? 0.68 + (n % 4) * 0.07 : isFunds ? 0.35 + (n % 5) * 0.09 : 0.45,
    recoveryPotential: 0.2 + (n % 8) * 0.09,
    distressProbability: isCrypto ? 0.38 + (n % 4) * 0.06 : isStocks ? 0.12 + (n % 7) * 0.05 : 0.08,
    valuationPressure: 0.18 + (n % 9) * 0.07,
  };
  return {
    ...seed,
    summary: generated.summary,
    details: generated.details,
    internalCharacteristics,
  };
});

export function getInvestmentComparisonLabel(investment: Investment): string {
  return investment.instrumentType
    ? `${investment.subcategory} · ${investment.instrumentType}`
    : investment.subcategory;
}
