"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import BrandLogo from "../components/BrandLogo";
import GlossaryHelp, {
  FINANCIAL_GLOSSARY,
} from "../components/GlossaryHelp";
import ThemeToggle from "../components/ThemeToggle";
import InvestmentCard from "../components/market/InvestmentCard";
import InvestmentComparison from "../components/market/InvestmentComparison";
import InvestmentDetails from "../components/market/InvestmentDetails";
import InvestmentFilters from "../components/market/InvestmentFilters";
import MarketBrowseCard from "../components/market/MarketBrowseCard";
import MissionProgress from "../components/market/MissionProgress";
import MissionRulesDialog from "../components/market/MissionRulesDialog";
import MissionValidationPanel from "../components/market/MissionValidationPanel";
import { INVESTMENTS } from "../data/investments";
import {
  INVESTMENT_MACRO_CATEGORIES,
  INVESTMENT_PROFILE_RULES,
  INVESTMENT_SUBCATEGORIES,
  PRIVATE_CREDIT_INSTRUMENTS,
  isInvestmentProfile,
} from "../lib/investment-categories";
import {
  getSelectionLimitMessage,
  isInvestmentLocked,
  REQUIRED_TOTAL,
  validateMissionSelection,
} from "../lib/market-mission";
import { useChallengeDraft } from "../lib/challenge-draft";
import {
  calculatePortfolioAllocation,
  formatCurrencyFromCents,
  getAllocationInputError,
  getInitialCapitalCents,
  parseCurrencyToCents,
} from "../lib/portfolio-allocation";
import {
  createInitialSimulationState,
  createSimulationSeed,
} from "../lib/simulationEngine";
import type { Investment } from "../types/investment";
import { getInvestmentComparisonGroup } from "../types/investment";

const profileLabels = {
  conservador: "Conservador",
  moderado: "Moderado",
  arrojado: "Arrojado",
} as const;

export default function MercadoPage() {
  const router = useRouter();
  const { draft, isHydrated, setDraft } = useChallengeDraft();
  const isRpgCatalogMode =
    draft.rpgPortfolioInitialized && Boolean(draft.simulationState);
  const [activeMacroCategory, setActiveMacroCategory] =
    useState<Investment["macroCategory"] | null>(null);
  const [activeSubcategory, setActiveSubcategory] = useState<string | null>(
    null,
  );
  const [activeInstrumentType, setActiveInstrumentType] = useState<
    string | null
  >(null);
  const [search, setSearch] = useState("");
  const [showAllInvestments, setShowAllInvestments] = useState(false);
  const [analysisInvestment, setAnalysisInvestment] =
    useState<Investment | null>(null);
  const [comparisonIds, setComparisonIds] = useState<string[]>([]);
  const [comparisonOpen, setComparisonOpen] = useState(false);
  const [selectionOpen, setSelectionOpen] = useState(false);
  const [startReviewOpen, setStartReviewOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);

  const profile = isInvestmentProfile(draft.profile) ? draft.profile : null;
  const selectedInvestments = useMemo(
    () =>
      draft.selectedInvestmentIds.flatMap((id) => {
        const investment = INVESTMENTS.find((item) => item.id === id);
        return investment ? [investment] : [];
      }),
    [draft.selectedInvestmentIds],
  );
  const profileRules = profile ? INVESTMENT_PROFILE_RULES[profile] : null;
  const missionValidation = validateMissionSelection(
    profile,
    selectedInvestments,
  );
  const missionComplete = missionValidation.complete;
  const initialCapitalCents = getInitialCapitalCents(
    draft.capitalChoice,
    draft.customCapital,
  );
  const portfolioAllocation = useMemo(
    () =>
      profile
        ? calculatePortfolioAllocation(
            selectedInvestments,
            draft.investmentAllocations,
            initialCapitalCents,
            profile,
          )
        : null,
    [
      draft.investmentAllocations,
      initialCapitalCents,
      profile,
      selectedInvestments,
    ],
  );
  const completedCategories = new Set(
    missionValidation.categories
      .filter((category) => category.complete)
      .map((category) => category.id),
  );
  const currentSubcategoryInvestments = INVESTMENTS.filter(
    (investment) =>
      investment.macroCategory === activeMacroCategory &&
      investment.subcategory === activeSubcategory &&
      (activeInstrumentType === null ||
        investment.instrumentType === activeInstrumentType),
  );
  const selectedComparisonInvestments = currentSubcategoryInvestments.filter(
    (investment) => comparisonIds.includes(investment.id),
  );
  const comparisonGroup =
    selectedComparisonInvestments.length > 0
      ? getInvestmentComparisonGroup(selectedComparisonInvestments[0])
      : null;

  const visibleInvestments = currentSubcategoryInvestments.filter((investment) => {
    const normalizedSearch = search.trim().toLocaleLowerCase("pt-BR");
    if (
      normalizedSearch &&
      !investment.name.toLocaleLowerCase("pt-BR").includes(normalizedSearch) &&
      !investment.code.toLocaleLowerCase("pt-BR").includes(normalizedSearch)
    ) {
      return false;
    }
    return true;
  });
  const displayedInvestments = showAllInvestments
    ? visibleInvestments
    : visibleInvestments.slice(0, 5);

  function openMacroCategory(category: Investment["macroCategory"]) {
    setActiveMacroCategory(category);
    setActiveSubcategory(null);
    setActiveInstrumentType(null);
    setSearch("");
    setShowAllInvestments(false);
    setComparisonIds([]);
  }

  function openSubcategory(subcategory: string) {
    setActiveSubcategory(subcategory);
    setActiveInstrumentType(null);
    setSearch("");
    setShowAllInvestments(false);
    setComparisonIds([]);
  }

  function openCreditInstrument(instrumentType: string) {
    setActiveInstrumentType(instrumentType);
    setSearch("");
    setShowAllInvestments(false);
    setComparisonIds([]);
  }

  function openInvestmentAnalysis(investment: Investment) {
    setDraft((current) => ({
      ...current,
      analyzedInvestmentIds: current.analyzedInvestmentIds.includes(
        investment.id,
      )
        ? current.analyzedInvestmentIds
        : [...current.analyzedInvestmentIds, investment.id],
    }));
    setAnalysisInvestment(investment);
  }

  function buildPortfolio() {
    if (draft.rpgPortfolioInitialized && draft.simulationState) {
      router.push("/simulacao");
      return;
    }
    if (!missionComplete) return;
    if (!portfolioAllocation?.complete) {
      setSelectionOpen(true);
      return;
    }
    if (draft.initialQuizScore === null) {
      router.push("/quiz/inicial");
      return;
    }
    setSelectionOpen(false);
    setStartReviewOpen(true);
  }

  function startSimulation() {
    if (draft.rpgPortfolioInitialized && draft.simulationState) {
      router.push("/simulacao");
      return;
    }
    if (
      !portfolioAllocation?.complete ||
      portfolioAllocation.assets.length !== REQUIRED_TOTAL ||
      !missionComplete ||
      draft.initialQuizScore === null
    ) {
      return;
    }

    const allocationsCents = Object.fromEntries(
      portfolioAllocation.assets.map((asset) => [
        asset.investment.id,
        asset.amountCents,
      ]),
    );
    const seed =
      draft.classroomSettings?.seed ??
      createSimulationSeed(
        draft.name,
        initialCapitalCents,
        selectedInvestments,
        allocationsCents,
      );
    const simulationState = createInitialSimulationState(
      seed,
      INVESTMENTS,
      allocationsCents,
      initialCapitalCents,
    );

    setDraft((current) => ({ ...current, simulationState }));
    setStartReviewOpen(false);
    router.push("/simulacao");
  }

  function updateAllocation(investment: Investment, value: string) {
    setDraft((current) => ({
      ...current,
      investmentAllocations: {
        ...current.investmentAllocations,
        [investment.id]: value,
      },
    }));
  }

  function returnToMacroCategories() {
    setActiveMacroCategory(null);
    setActiveSubcategory(null);
    setActiveInstrumentType(null);
    setSearch("");
    setComparisonIds([]);
  }

  function toggleInvestment(investment: Investment) {
    const alreadySelected = draft.selectedInvestmentIds.includes(investment.id);

    if (alreadySelected) {
      setDraft((current) => ({
        ...current,
        selectedInvestmentIds: current.selectedInvestmentIds.filter(
          (id) => id !== investment.id,
        ),
      }));
      setComparisonIds((current) =>
        current.filter((id) => id !== investment.id),
      );
      return;
    }
    if (isInvestmentLocked(profile, investment)) return;
    setDraft((current) => {
      if (
        current.selectedInvestmentIds.includes(investment.id) ||
        current.selectedInvestmentIds.length >= REQUIRED_TOTAL
      ) {
        return current;
      }
      const currentSelection = current.selectedInvestmentIds.flatMap((id) => {
        const selected = INVESTMENTS.find((item) => item.id === id);
        return selected ? [selected] : [];
      });
      if (
        getSelectionLimitMessage(profile, currentSelection, investment) !==
        null
      ) {
        return current;
      }
      return {
        ...current,
        selectedInvestmentIds: [
          ...current.selectedInvestmentIds,
          investment.id,
        ],
      };
    });
  }

  function toggleComparison(investment: Investment) {
    setComparisonIds((current) => {
      if (current.includes(investment.id)) {
        return current.filter((id) => id !== investment.id);
      }
      if (current.length >= 4) return current;
      if (
        current.length > 0 &&
        comparisonGroup !== getInvestmentComparisonGroup(investment)
      ) {
        return current;
      }
      return [...current, investment.id];
    });
  }

  function addOrRemoveSelected(investment: Investment) {
    toggleInvestment(investment);
  }

  const activeMacro = INVESTMENT_MACRO_CATEGORIES.find(
    (category) => category.id === activeMacroCategory,
  );
  const privateCreditSelected =
    activeSubcategory === INVESTMENT_SUBCATEGORIES.privateCredit;
  const showingCreditInstrumentChooser =
    privateCreditSelected && activeInstrumentType === null;
  const showingInvestmentList =
    activeSubcategory !== null && !showingCreditInstrumentChooser;
  const activeTitle =
    activeInstrumentType ?? activeSubcategory ?? activeMacro?.name ?? "Mercado";

  function countSubcategory(subcategory: string, instrumentType?: string) {
    return INVESTMENTS.filter(
      (investment) =>
        investment.macroCategory === activeMacroCategory &&
        investment.subcategory === subcategory &&
        (instrumentType === undefined ||
          investment.instrumentType === instrumentType),
    ).length;
  }

  function countSelectedSubcategory(
    subcategory: string,
    instrumentType?: string,
  ) {
    return selectedInvestments.filter(
      (investment) =>
        investment.macroCategory === activeMacroCategory &&
        investment.subcategory === subcategory &&
        (instrumentType === undefined ||
          investment.instrumentType === instrumentType),
    ).length;
  }

  const allowedNavigationCategories = INVESTMENT_MACRO_CATEGORIES.filter(
    (category) => profileRules?.allocation[category.id] !== 0,
  );
  const nextSuggestedCategory =
    activeMacroCategory && completedCategories.has(activeMacroCategory)
      ? allowedNavigationCategories.find(
          (category) =>
            category.id !== activeMacroCategory &&
            !completedCategories.has(category.id),
        ) ??
        allowedNavigationCategories.find(
          (category) => !completedCategories.has(category.id),
        ) ??
        null
      : null;

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#07111f] pb-20 text-slate-100">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_78%_10%,rgba(30,99,190,0.16),transparent_36%),radial-gradient(ellipse_at_12%_82%,rgba(16,185,129,0.08),transparent_32%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.1] [background-image:linear-gradient(rgba(148,163,184,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.12)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:linear-gradient(to_bottom,black,transparent_78%)]"
      />

      <div className="relative mx-auto flex min-h-screen w-full max-w-[1600px] flex-col px-4 sm:px-7 lg:px-10">
        <header className="flex h-[68px] shrink-0 items-center justify-between border-b border-white/[0.08]">
          <BrandLogo />
          <div className="flex items-center gap-3">
            <ThemeToggle />
            {!activeMacroCategory && (
              <Link
                href="/missao"
                className="text-xs font-medium text-slate-400 transition hover:text-white sm:text-sm"
              >
                Voltar para missão
              </Link>
            )}
          </div>
        </header>

        <div className="sticky top-0 z-30 -mx-4 border-b border-white/[0.08] bg-[#07111f]/95 px-4 py-3 backdrop-blur-xl sm:-mx-7 sm:px-7 lg:-mx-10 lg:px-10">
          <div className="mx-auto max-w-[1520px]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div>
                  <div className="text-[10px] font-semibold tracking-[0.16em] text-emerald-300">
                    {isRpgCatalogMode
                      ? "CONSULTA · CATÁLOGO"
                      : "ETAPA 3 · MERCADO E CARTEIRA"}
                  </div>
                  <div className="mt-0.5 text-sm font-medium text-slate-200">
                    {isRpgCatalogMode ? "Investimentos" : "Mercado"}
                  </div>
                </div>
                <div className="hidden h-8 w-px bg-white/[0.08] sm:block" />
                {!isRpgCatalogMode && <div className="hidden min-w-40 sm:block">
                  <div className="mb-1 flex justify-between text-[10px] text-slate-500">
                    <span>Progresso da missão</span>
                    <span>{missionValidation.validTotal}/{missionValidation.requiredTotal}</span>
                  </div>
                  <div
                    className="h-1.5 overflow-hidden rounded-full bg-white/[0.08]"
                    role="progressbar"
                    aria-label="Progresso de seleção da missão"
                    aria-valuemin={0}
                    aria-valuemax={missionValidation.requiredTotal}
                    aria-valuenow={missionValidation.validTotal}
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-300 transition-[width]"
                      style={{
                        width: `${(missionValidation.validTotal / missionValidation.requiredTotal) * 100}%`,
                      }}
                    />
                  </div>
                </div>}
              </div>
              <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-5">
                <div>
                  <div className="text-[9px] uppercase tracking-wide text-slate-500 sm:text-[10px]">
                    Capital inicial
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-slate-100 sm:text-sm">
                    {formatCurrencyFromCents(initialCapitalCents)}
                  </div>
                </div>
                <div>
                  <div className="text-[9px] uppercase tracking-wide text-slate-500 sm:text-[10px]">
                    Perfil
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-slate-100 sm:text-sm">
                    {profile ? profileLabels[profile] : "Não configurado"}
                  </div>
                </div>
                <div>
                  <div className="text-[9px] uppercase tracking-wide text-slate-500 sm:text-[10px]">
                    Investido
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-slate-100 sm:text-sm">
                    {formatCurrencyFromCents(portfolioAllocation?.investedCents ?? 0)}
                  </div>
                </div>
                <div>
                  <div className="text-[9px] uppercase tracking-wide text-slate-500 sm:text-[10px]">
                    Disponível
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-emerald-300 sm:text-sm">
                    {formatCurrencyFromCents(portfolioAllocation?.cashCents ?? initialCapitalCents)}
                  </div>
                </div>
                <div>
                  <div className="text-[9px] uppercase tracking-wide text-slate-500 sm:text-[10px]">
                    Selecionados
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-emerald-300 sm:text-sm">
                    {missionValidation.validTotal}/{missionValidation.requiredTotal}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <section className="py-6 sm:py-8">
          {(activeMacro || activeSubcategory) && (
            <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={returnToMacroCategories}
                className="text-slate-500 transition hover:text-emerald-200"
              >
                Mercado
              </button>
              {activeMacro && (
                <>
                  <span className="text-slate-700" aria-hidden="true">/</span>
                  {activeSubcategory ? (
                    <button
                      type="button"
                      onClick={() => openMacroCategory(activeMacro.id)}
                      className="text-slate-500 transition hover:text-emerald-200"
                    >
                      {activeMacro.name}
                    </button>
                  ) : (
                    <span className="font-medium text-slate-200">
                      {activeMacro.name}
                    </span>
                  )}
                </>
              )}
              {activeSubcategory && (
                <>
                  <span className="text-slate-700" aria-hidden="true">/</span>
                  {activeInstrumentType ? (
                    <button
                      type="button"
                      onClick={() => openSubcategory(activeSubcategory)}
                      className="text-slate-500 transition hover:text-emerald-200"
                    >
                      {activeSubcategory}
                    </button>
                  ) : (
                    <span className="font-medium text-slate-200">
                      {activeSubcategory}
                    </span>
                  )}
                </>
              )}
              {activeInstrumentType && (
                <>
                  <span className="text-slate-700" aria-hidden="true">/</span>
                  <span className="font-medium text-slate-200">
                    {activeInstrumentType}
                  </span>
                </>
              )}
            </nav>
          )}

          <div className="mb-6">
            {!activeMacroCategory ? (
              <>
                <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-sky-300/15 bg-sky-300/[0.06] px-3 py-1.5 text-[10px] font-medium tracking-wide text-sky-200">
                  {isRpgCatalogMode
                    ? "CATÁLOGO DE CONSULTA"
                    : "ETAPA 3 DE 4 · MERCADO"}
                </div>
                <h1 className="text-2xl font-semibold tracking-[-0.035em] text-white sm:text-3xl">
                  {isRpgCatalogMode
                    ? "Explore os investimentos"
                    : "Analise antes de investir"}
                </h1>
                <p className="mt-2 text-sm text-slate-400 sm:text-base">
                  {isRpgCatalogMode
                    ? "Consulte ativos e indicadores. Esta área é opcional e não interrompe sua jornada."
                    : "Os números contam uma história. Sua missão é interpretá-la."}
                </p>
              </>
            ) : showingInvestmentList ? (
              <>
                <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-sky-300/15 bg-sky-300/[0.06] px-3 py-1.5 text-[10px] font-medium tracking-wide text-sky-200">
                  ANALISE · COMPARE · ESCOLHA
                </div>
                <h1 className="text-2xl font-semibold tracking-[-0.035em] text-white sm:text-3xl">
                  {activeTitle}
                </h1>
                <p className="mt-2 text-sm text-slate-400 sm:text-base">
                  {isRpgCatalogMode
                    ? "Analise indicadores e compare ativos sem alterar sua carteira."
                    : "Analise os indicadores e faça suas escolhas."}
                </p>
              </>
            ) : (
              <>
                <h1 className="text-2xl font-semibold tracking-[-0.035em] text-white sm:text-3xl">
                  {showingCreditInstrumentChooser
                    ? "Crédito Privado"
                    : activeMacro?.name}
                </h1>
                <p className="mt-2 text-sm text-slate-400 sm:text-base">
                  {showingCreditInstrumentChooser
                    ? "Explore os instrumentos disponíveis nesta subcategoria."
                    : activeMacro?.description}
                </p>
              </>
            )}
          </div>

          {!activeMacroCategory ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {INVESTMENT_MACRO_CATEGORIES.map((category) => {
                const locked = profileRules?.allocation[category.id] === 0;
                const titleById = {
                  fixedIncome: "RENDA FIXA",
                  variableIncome: "RENDA VARIÁVEL",
                  fundsAndAlternatives: "FUNDOS E ALTERNATIVOS",
                } as const;
                const descriptionById = {
                  fixedIncome:
                    "Investimentos com diferentes características de rentabilidade, prazo e liquidez.",
                  variableIncome: "Ativos sujeitos às oscilações do mercado.",
                  fundsAndAlternatives:
                    "Outras formas de diversificar e construir patrimônio.",
                } as const;
                const subcategoriesById = {
                  fixedIncome:
                    "Tesouro • CDB • LCI/LCA • Poupança • Crédito Privado",
                  variableIncome: "Ações • FIIs • ETFs • BDRs",
                  fundsAndAlternatives:
                    "Fundos • Previdência • Criptomoedas • Imóveis",
                } as const;
                return (
                  <MarketBrowseCard
                    key={category.id}
                    title={titleById[category.id]}
                    description={descriptionById[category.id]}
                    subcategories={subcategoriesById[category.id].split(" • ")}
                    variant={category.id}
                    locked={locked}
                    onExplore={() => openMacroCategory(category.id)}
                  />
                );
              })}
            </div>
          ) : !activeSubcategory ? (
            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_280px]">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-2">
                {activeMacro?.subcategories.map((subcategory) => {
                  const count = countSubcategory(subcategory);
                  const locked =
                    !isRpgCatalogMode &&
                    profile === "conservador" &&
                    subcategory === INVESTMENT_SUBCATEGORIES.cryptocurrencies;
                  return (
                    <MarketBrowseCard
                      key={subcategory}
                      title={subcategory}
                      count={count}
                      selectedCount={
                        isRpgCatalogMode
                          ? undefined
                          : countSelectedSubcategory(subcategory)
                      }
                      locked={locked}
                      onExplore={() => openSubcategory(subcategory)}
                    />
                  );
                })}
                {activeMacroCategory === "fixedIncome" && (
                  <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 sm:col-span-2">
                    <p className="text-xs leading-5 text-slate-500">
                      Dentro de Crédito Privado você encontrará LC, LF, CRI, CRA e Debêntures.
                    </p>
                  </div>
                )}
              </div>
              {!isRpgCatalogMode && (
                <MissionProgress
                  validation={missionValidation}
                  onViewRules={() => setRulesOpen(true)}
                  onNavigate={openMacroCategory}
                  className="xl:sticky xl:top-36"
                />
              )}
            </div>
          ) : showingCreditInstrumentChooser ? (
            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_280px]">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {PRIVATE_CREDIT_INSTRUMENTS.map((instrument) => (
                  <MarketBrowseCard
                    key={instrument}
                    title={instrument}
                    count={countSubcategory(
                      INVESTMENT_SUBCATEGORIES.privateCredit,
                      instrument,
                    )}
                    selectedCount={countSelectedSubcategory(
                      INVESTMENT_SUBCATEGORIES.privateCredit,
                      instrument,
                    )}
                    locked={false}
                    onExplore={() => openCreditInstrument(instrument)}
                  />
                ))}
              </div>
              {!isRpgCatalogMode && (
                <MissionProgress
                  validation={missionValidation}
                  onViewRules={() => setRulesOpen(true)}
                  onNavigate={openMacroCategory}
                  className="xl:sticky xl:top-36"
                />
              )}
            </div>
          ) : (
            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_280px]">
              <section aria-label={`Investimentos: ${activeTitle}`}>
                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-slate-500">
                    {displayedInvestments.length} de {visibleInvestments.length} opções fictícias para analisar
                  </p>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <InvestmentFilters
                      search={search}
                      onSearchChange={setSearch}
                    />
                    {selectedComparisonInvestments.length >= 2 && (
                      <button
                        type="button"
                        onClick={() => setComparisonOpen(true)}
                        className="min-h-10 shrink-0 rounded-lg border border-sky-300/20 bg-sky-300/[0.06] px-3 text-xs font-medium text-sky-200 transition hover:bg-sky-300/[0.1] focus-visible:outline-2 focus-visible:outline-sky-300"
                      >
                        Comparar ({selectedComparisonInvestments.length})
                      </button>
                    )}
                  </div>
                </div>

                {visibleInvestments.length > 0 ? (
                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {displayedInvestments.map((investment) => {
                      const locked =
                        !isRpgCatalogMode &&
                        isInvestmentLocked(profile, investment);
                      const selected =
                        !isRpgCatalogMode &&
                        draft.selectedInvestmentIds.includes(investment.id);
                      const selectionLimitMessage = selected
                        ? null
                        : locked
                          ? null
                          : getSelectionLimitMessage(
                            profile,
                            selectedInvestments,
                            investment,
                          );
                      const isCompareGroupCompatible =
                        comparisonGroup === null ||
                        comparisonGroup ===
                          getInvestmentComparisonGroup(investment);
                      const allocationDetails =
                        portfolioAllocation?.assets.find(
                          (asset) => asset.investment.id === investment.id,
                        );
                      const allocationError =
                        selected && profile
                          ? getAllocationInputError(
                              draft.investmentAllocations[investment.id] ?? "",
                              investment,
                              selectedInvestments,
                              draft.investmentAllocations,
                              initialCapitalCents,
                              profile,
                            )
                          : null;
                      const allocationValueCents = parseCurrencyToCents(
                        draft.investmentAllocations[investment.id] ?? "",
                      );
                      const minimumDisplayCents =
                        allocationDetails?.minimumCents ||
                        Math.round(investment.price * 100);
                      return (
                        <div key={investment.id} className="flex flex-col gap-2">
                          <InvestmentCard
                            investment={investment}
                            selected={selected}
                            locked={locked}
                            selectionLimitMessage={selectionLimitMessage}
                            compareChecked={comparisonIds.includes(investment.id)}
                            showSelectionControls={!isRpgCatalogMode}
                            compareDisabled={
                              locked ||
                              (!comparisonIds.includes(investment.id) &&
                                (comparisonIds.length >= 4 ||
                                  !isCompareGroupCompatible))
                            }
                            onAnalyze={openInvestmentAnalysis}
                            onToggleSelection={toggleInvestment}
                            onToggleComparison={toggleComparison}
                          />
                          {!isRpgCatalogMode && selected && (
                            <div className="rounded-xl border border-emerald-300/15 bg-[#0c1929]/70 p-3">
                              <label
                                htmlFor={`allocation-${investment.id}`}
                                className="block text-xs font-medium text-slate-200"
                              >
                                {investment.macroCategory === "fixedIncome"
                                  ? "Valor da aplicação inicial"
                                  : "Valor inicial a investir"}
                              </label>
                              <div className="mt-2 flex items-center rounded-lg border border-white/10 bg-[#081321] focus-within:border-emerald-300/40">
                                <span className="pl-3 text-xs text-slate-500">R$</span>
                                <input
                                  id={`allocation-${investment.id}`}
                                  type="text"
                                  inputMode="decimal"
                                  autoComplete="off"
                                  value={
                                    draft.investmentAllocations[investment.id] ??
                                    ""
                                  }
                                  onChange={(event) =>
                                    updateAllocation(investment, event.target.value)
                                  }
                                  aria-invalid={Boolean(
                                    allocationError ||
                                      allocationDetails?.belowMinimum ||
                                      allocationDetails?.aboveMaximum,
                                  )}
                                  className="w-full rounded-lg bg-transparent px-3 py-2.5 text-sm text-slate-100 outline-none placeholder:text-slate-600"
                                  placeholder="0,00"
                                />
                              </div>
                              <p className="mt-2 text-[10px] leading-4 text-slate-500">
                                {allocationDetails?.minimumCents
                                  ? "Aplicação mínima: "
                                  : "Preço unitário: "}
                                {formatCurrencyFromCents(minimumDisplayCents)}{" "}
                                · Limite: {formatCurrencyFromCents(
                                  allocationDetails?.maximumCents ?? 0,
                                )}
                              </p>
                              {allocationError === "concentration" ||
                              allocationDetails?.aboveMaximum ? (
                                <p className="mt-1 text-[10px] text-amber-200">
                                  O valor ultrapassa o limite de concentração do perfil.
                                </p>
                              ) : allocationError === "insufficient-capital" ||
                                portfolioAllocation?.hasInsufficientCapital ? (
                                <p className="mt-1 text-[10px] text-amber-200">
                                  O total informado ultrapassa o capital inicial.
                                </p>
                              ) : allocationDetails?.belowMinimum ? (
                                <p className="mt-1 text-[10px] text-amber-200">
                                  Informe pelo menos{" "}
                                  {formatCurrencyFromCents(
                                    allocationDetails.minimumCents,
                                  )}.
                                </p>
                              ) : allocationValueCents > 0 ? (
                                <p className="mt-1 text-[10px] text-emerald-200">
                                  Alocação registrada na carteira.
                                </p>
                              ) : null}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-5 py-12 text-center">
                    <p className="text-sm font-medium text-slate-300">
                      Nenhum investimento encontrado.
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Ajuste a busca para ver outras opções.
                    </p>
                  </div>
                )}
                {visibleInvestments.length > 5 && (
                  <button
                    type="button"
                    onClick={() => setShowAllInvestments((value) => !value)}
                    className="mt-4 min-h-11 w-full rounded-xl border border-sky-300/20 bg-sky-300/[0.05] px-4 text-sm font-semibold text-sky-200 hover:bg-sky-300/[0.1] sm:w-auto"
                  >
                    {showAllInvestments
                      ? "Mostrar somente os primeiros 5"
                      : `Consultar mais ${visibleInvestments.length - 5} ativos`}
                  </button>
                )}
              </section>
              {!isRpgCatalogMode && (
                <MissionProgress
                  validation={missionValidation}
                  onViewRules={() => setRulesOpen(true)}
                  onNavigate={openMacroCategory}
                  className="xl:sticky xl:top-36"
                />
              )}
            </div>
          )}

          {!isRpgCatalogMode && missionComplete ? (
            <div className="mt-6 rounded-2xl border border-emerald-300/20 bg-emerald-300/[0.06] p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-300/10 text-lg text-emerald-300" aria-hidden="true">
                  ✓
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-emerald-200 sm:text-base">
                    Missão de seleção concluída!
                  </h2>
                  <p className="mt-1 text-xs leading-5 text-emerald-100/70 sm:text-sm">
                    Todos os requisitos do seu perfil foram atendidos. Você ainda pode voltar e modificar suas escolhas.
                  </p>
                </div>
              </div>
            </div>
          ) : !isRpgCatalogMode && activeMacroCategory &&
            completedCategories.has(activeMacroCategory) ? (
            <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-emerald-300/20 bg-emerald-300/[0.05] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="flex items-start gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-300/10 text-lg text-emerald-300" aria-hidden="true">
                  ✓
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-emerald-200">
                    {activeMacro?.name} concluída!
                  </h2>
                  <p className="mt-1 text-xs leading-5 text-emerald-100/70">
                    Você atingiu a quantidade necessária para esta categoria.
                  </p>
                </div>
              </div>
              {nextSuggestedCategory && (
                <button
                  type="button"
                  onClick={() => openMacroCategory(nextSuggestedCategory.id)}
                  className="inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-lg border border-emerald-300/20 bg-emerald-300/[0.07] px-4 text-xs font-semibold text-emerald-100 transition hover:bg-emerald-300/[0.12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300 sm:self-center"
                >
                  Explorar {nextSuggestedCategory.name}
                  <span aria-hidden="true">→</span>
                </button>
              )}
            </div>
          ) : null}

          {!isRpgCatalogMode && (
            <MissionValidationPanel
              validation={missionValidation}
              onNavigate={openMacroCategory}
              onBuildPortfolio={buildPortfolio}
            />
          )}

          <div className="mt-7 flex flex-col-reverse gap-3 border-t border-white/[0.08] pt-5 sm:flex-row sm:items-center sm:justify-between">
            {!activeMacroCategory ? (
              <Link
                href="/missao"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/10 px-4 text-sm font-medium text-slate-300 transition hover:border-white/20 hover:bg-white/[0.04] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400"
              >
                <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden="true">
                  <path d="M16 10H4m5 5-5-5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Voltar para missão
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (activeSubcategory) {
                    openMacroCategory(activeMacroCategory);
                  } else {
                    returnToMacroCategories();
                  }
                }}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/10 px-4 text-sm font-medium text-slate-300 transition hover:border-white/20 hover:bg-white/[0.04] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400"
              >
                <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden="true">
                  <path d="M16 10H4m5 5-5-5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {activeSubcategory
                  ? `Voltar para ${activeMacro?.name}`
                  : "Voltar para Mercado"}
              </button>
            )}
            {!isRpgCatalogMode && <div className="flex flex-col items-stretch gap-2 sm:items-end">
              <button
                type="button"
                disabled={!missionComplete || !isHydrated}
                onClick={buildPortfolio}
                className="min-h-11 rounded-xl bg-emerald-400 px-5 text-sm font-semibold text-[#07111f] transition hover:bg-emerald-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400 disabled:hover:bg-slate-700"
              >
                {portfolioAllocation?.complete
                  ? draft.initialQuizScore === null
                    ? "Fazer quiz e revisar carteira"
                    : "Revisar carteira e iniciar"
                  : "Distribua o capital nos investimentos"}
              </button>
              <span aria-live="polite" className="text-center text-[11px] text-slate-500 sm:text-right">
                {missionComplete
                  ? portfolioAllocation?.complete
                    ? "Valores e limites validados."
                    : "Informe os valores nos investimentos selecionados."
                  : missionValidation.overLimitTotal > 0
                    ? `Remova ${missionValidation.overLimitTotal} investimento(s) para respeitar o limite total.`
                    : `Complete os requisitos pendentes para continuar${missionValidation.remainingTotal > 0 ? ` (${missionValidation.remainingTotal} escolhas)` : ""}.`}
              </span>
            </div>}
          </div>
        </section>
        <section
          aria-labelledby="financial-glossary-title"
          className="mb-8 rounded-2xl border border-white/[0.08] bg-[#0c1929]/65 p-4 sm:p-6"
        >
          <div>
            <p className="text-[10px] font-semibold tracking-[0.16em] text-sky-300">
              APRENDA OS INDICADORES
            </p>
            <h2
              id="financial-glossary-title"
              className="mt-1 text-base font-semibold text-white sm:text-lg"
            >
              Glossário financeiro
            </h2>
            <p className="mt-1 text-xs leading-5 text-slate-400">
              Toque no ícone de ajuda para ver uma explicação simples e um
              exemplo prático.
            </p>
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {FINANCIAL_GLOSSARY.map((entry) => (
              <li
                key={entry.id}
                className="flex min-h-12 items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2"
              >
                <span className="text-xs font-medium text-slate-300">
                  {entry.term}
                </span>
                <GlossaryHelp termId={entry.id} />
              </li>
            ))}
          </ul>
        </section>
      </div>

      {!isRpgCatalogMode && <button
        type="button"
        onClick={() => setSelectionOpen(true)}
        className="fixed right-4 bottom-4 z-40 inline-flex min-h-12 items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-400 px-5 text-sm font-semibold text-[#07111f] shadow-xl shadow-black/30 transition hover:bg-emerald-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
      >
        <SelectionIcon />
        Resumo da carteira ({selectedInvestments.length})
      </button>}

      {analysisInvestment && (
        <InvestmentDetails
          investment={analysisInvestment}
          onClose={() => setAnalysisInvestment(null)}
        />
      )}

      {comparisonOpen && selectedComparisonInvestments.length >= 2 && (
        <InvestmentComparison
          investments={selectedComparisonInvestments}
          onClose={() => setComparisonOpen(false)}
        />
      )}

      {rulesOpen && (
        <MissionRulesDialog
          profile={profile}
          onClose={() => setRulesOpen(false)}
        />
      )}

      {selectionOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#020812]/80 p-0 backdrop-blur-sm sm:items-center sm:p-5">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="selection-title"
            className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-white/10 bg-[#0a1726] p-5 shadow-2xl shadow-black/50 sm:rounded-3xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[10px] font-semibold tracking-[0.18em] text-emerald-300">
                  {missionValidation.validTotal}/{missionValidation.requiredTotal} SELECIONADOS
                </div>
                <h2 id="selection-title" className="mt-1 text-lg font-semibold text-white">
                  Resumo da carteira
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectionOpen(false)}
                className="flex size-9 items-center justify-center rounded-lg border border-white/10 text-slate-400 hover:bg-white/[0.05] hover:text-white"
                aria-label="Fechar minha seleção"
              >
                <CloseIcon />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <SummaryMetric
                label="Capital"
                value={formatCurrencyFromCents(initialCapitalCents)}
              />
              <SummaryMetric
                label="Investido"
                value={formatCurrencyFromCents(
                  portfolioAllocation?.investedCents ?? 0,
                )}
              />
              <SummaryMetric
                label="Disponível"
                value={formatCurrencyFromCents(
                  portfolioAllocation?.cashCents ?? initialCapitalCents,
                )}
              />
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {(portfolioAllocation?.categories ?? []).map((category) => (
                <SummaryMetric
                  key={category.id}
                  label={category.name}
                  value={`${formatCurrencyFromCents(category.amountCents)} · ${category.percentage.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`}
                />
              ))}
            </div>
            {portfolioAllocation && !portfolioAllocation.complete && (
              <p className="mt-3 rounded-lg border border-amber-300/15 bg-amber-300/[0.04] px-3 py-2 text-[11px] leading-5 text-amber-100/80">
                {portfolioAllocation.hasMissingAllocations
                  ? "Informe um valor positivo para cada ativo selecionado."
                  : portfolioAllocation.hasMinimumErrors
                    ? "Respeite a aplicação mínima indicada em cada investimento."
                    : portfolioAllocation.hasConcentrationErrors
                      ? "Reduza os valores que ultrapassam o limite por ativo."
                      : portfolioAllocation.hasInsufficientCapital
                        ? "O total investido ultrapassa o capital inicial."
                        : "Revise os valores antes de iniciar."}
              </p>
            )}
            {selectedInvestments.length > 0 ? (
              <ul className="mt-5 space-y-2">
                {selectedInvestments.map((investment) => (
                  <li
                    key={investment.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-100">
                        {investment.code}
                      </div>
                      <div className="mt-0.5 truncate text-xs text-slate-400">
                        {investment.name}
                      </div>
                      <div className="mt-1 text-[10px] text-emerald-200">
                        {formatCurrencyFromCents(
                          parseCurrencyToCents(
                            draft.investmentAllocations[investment.id] ?? "",
                          ),
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => addOrRemoveSelected(investment)}
                      className="shrink-0 rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-slate-400 hover:border-rose-300/20 hover:text-rose-200"
                    >
                      Remover
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-5 rounded-xl border border-dashed border-white/10 p-5 text-center text-sm text-slate-500">
                Ainda não há investimentos selecionados.
              </p>
            )}
          </section>
        </div>
      )}
      {startReviewOpen && portfolioAllocation && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-[#020812]/80 p-0 backdrop-blur-sm sm:items-center sm:p-5">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="start-review-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-white/10 bg-[#0a1726] p-5 shadow-2xl shadow-black/50 sm:rounded-3xl sm:p-7"
          >
            <p className="text-[10px] font-semibold tracking-[0.18em] text-emerald-300">
              REVISÃO DA CARTEIRA
            </p>
            <h2
              id="start-review-title"
              className="mt-1 text-lg font-semibold text-white sm:text-xl"
            >
              Confirme sua carteira para iniciar
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Sua seleção e os valores informados serão usados como ponto de
              partida. O restante do catálogo ficará disponível no Home Broker.
            </p>
            <div className="mt-5 grid grid-cols-3 gap-2">
              <SummaryMetric
                label="Capital inicial"
                value={formatCurrencyFromCents(initialCapitalCents)}
              />
              <SummaryMetric
                label="Investido"
                value={formatCurrencyFromCents(
                  portfolioAllocation.investedCents,
                )}
              />
              <SummaryMetric
                label="Caixa disponível"
                value={formatCurrencyFromCents(
                  portfolioAllocation.cashCents,
                )}
              />
            </div>
            <ul className="mt-4 max-h-56 divide-y divide-white/[0.06] overflow-y-auto rounded-xl border border-white/[0.08]">
              {portfolioAllocation.assets.map((asset) => (
                <li
                  key={asset.investment.id}
                  className="flex items-center justify-between gap-3 px-3 py-2.5 text-xs"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-slate-200">
                      {asset.investment.name}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {asset.investment.code}
                    </span>
                  </span>
                  <span className="shrink-0 font-semibold text-emerald-200">
                    {formatCurrencyFromCents(asset.amountCents)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setStartReviewOpen(false)}
                className="min-h-11 rounded-lg border border-white/10 px-4 text-sm font-medium text-slate-300 transition hover:bg-white/[0.04]"
              >
                Continuar ajustando
              </button>
              <button
                type="button"
                onClick={startSimulation}
                disabled={
                  !portfolioAllocation.complete ||
                  draft.initialQuizScore === null
                }
                className="min-h-11 rounded-lg bg-emerald-400 px-5 text-sm font-semibold text-[#07111f] transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
              >
                Iniciar desafio
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

function SummaryMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-lg border border-white/[0.06] bg-[#0c1929]/80 px-2.5 py-2">
      <div className="truncate text-[9px] text-slate-500 sm:text-[10px]">
        {label}
      </div>
      <div className="mt-1 truncate text-[10px] font-semibold text-slate-100 sm:text-xs">
        {value}
      </div>
    </div>
  );
}

function SelectionIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden="true">
      <path d="M5.5 3.5h9a1.5 1.5 0 0 1 1.5 1.5v11l-6-3.5-6 3.5V5a1.5 1.5 0 0 1 1.5-1.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden="true">
      <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}
