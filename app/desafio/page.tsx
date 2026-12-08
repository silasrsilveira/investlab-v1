"use client";

import { type FormEvent } from "react";
import Link from "next/link";
import BrandLogo from "../components/BrandLogo";
import Footer from "../components/Footer";
import PlayerProfile from "../components/PlayerProfile";
import { useRouter } from "next/navigation";
import ThemeToggle from "../components/ThemeToggle";
import { useChallengeDraft } from "../lib/challenge-draft";

const capitalOptions = [
  { value: "50000", label: "R$ 50.000" },
  { value: "100000", label: "R$ 100.000" },
  { value: "300000", label: "R$ 300.000" },
] as const;

const profiles = [
  {
    value: "conservador",
    name: "Conservador",
    description: "Prefiro segurança e menor oscilação.",
    icon: "◈",
    tone: "text-sky-300",
    selected: "border-sky-300/50 bg-sky-300/[0.08]",
  },
  {
    value: "moderado",
    name: "Moderado",
    description: "Aceito algum risco buscando melhores resultados.",
    icon: "◉",
    tone: "text-emerald-300",
    selected: "border-emerald-300/50 bg-emerald-300/[0.08]",
  },
  {
    value: "arrojado",
    name: "Arrojado",
    description: "Aceito maior volatilidade buscando maior retorno.",
    icon: "⬈",
    tone: "text-violet-300",
    selected: "border-violet-300/50 bg-violet-300/[0.08]",
  },
] as const;

const objectives = [
  "Construção de patrimônio",
  "Aposentadoria",
  "Renda passiva",
  "Independência financeira",
  "Outro",
] as const;

const horizons = [
  { value: "curto", title: "Curto prazo", detail: "Até 2 anos" },
  { value: "medio", title: "Médio prazo", detail: "De 3 a 5 anos" },
  { value: "longo", title: "Longo prazo", detail: "Acima de 5 anos" },
] as const;

const controlClass =
  "w-full rounded-xl border border-white/10 bg-[#081321] px-4 py-3.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-emerald-300/50 focus:ring-2 focus:ring-emerald-300/10";
const classroomCapitalFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export default function DesafioPage() {
  const router = useRouter();
  const { draft, setDraft } = useChallengeDraft();

  const hasValidCapital =
    draft.capitalChoice !== "" &&
    (draft.capitalChoice !== "outro" ||
      (draft.customCapital.trim() !== "" &&
        Number.isFinite(Number(draft.customCapital)) &&
        Number(draft.customCapital) > 0));
  const isFormValid =
    draft.name.trim().length > 0 &&
    hasValidCapital &&
    draft.profile !== "" &&
    draft.objective !== "" &&
    draft.horizon !== "";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isFormValid) return;
    router.push("/missao");
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#07111f] text-slate-100">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_78%_10%,rgba(30,99,190,0.16),transparent_36%),radial-gradient(ellipse_at_12%_82%,rgba(16,185,129,0.08),transparent_32%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.1] [background-image:linear-gradient(rgba(148,163,184,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.12)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:linear-gradient(to_bottom,black,transparent_78%)]"
      />

      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-5 sm:px-8 lg:px-12">
        <header className="flex h-[76px] shrink-0 items-center justify-between border-b border-white/[0.08]">
          <BrandLogo />
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <div className="text-xs font-medium text-slate-500 sm:text-sm">
              Desafio de investimentos
            </div>
          </div>
        </header>

        <div className="mx-auto w-full max-w-4xl flex-1 py-8 sm:py-12">
          <div className="mb-8 rounded-2xl border border-white/[0.08] bg-[#0c1929]/75 p-5 sm:mb-10 sm:flex sm:items-center sm:gap-6 sm:px-6 sm:py-5">
            <div className="flex shrink-0 items-center justify-between gap-4 sm:block">
              <div className="text-[11px] font-semibold tracking-[0.16em] text-emerald-300">
                ETAPA 1 DE 4
              </div>
              <div className="text-sm font-medium text-slate-200 sm:mt-1.5">
                Configuração
              </div>
            </div>
            <div
              className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/[0.08] sm:mt-0 sm:flex-1"
              role="progressbar"
              aria-label="Progresso do desafio"
              aria-valuemin={1}
              aria-valuemax={4}
              aria-valuenow={1}
            >
              <div className="h-full w-1/4 rounded-full bg-gradient-to-r from-sky-400 to-emerald-300" />
            </div>
            <span className="mt-2 hidden shrink-0 text-xs text-slate-500 sm:block">
              25% concluído
            </span>
          </div>

          <div className="mb-8 sm:mb-9">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-sky-300/15 bg-sky-300/[0.06] px-3 py-1.5 text-[11px] font-medium tracking-wide text-sky-200">
              <span className="size-1.5 rounded-full bg-sky-300" />
              VAMOS PERSONALIZAR SUA EXPERIÊNCIA
            </div>
            <h1 className="text-3xl leading-tight font-semibold tracking-[-0.035em] text-white sm:text-4xl">
              Prepare-se para o desafio
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base sm:leading-7">
              Antes de começar, precisamos conhecer um pouco sobre você e sua estratégia.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <section className="rounded-2xl border border-white/[0.08] bg-[#0c1929]/75 p-5 sm:p-7">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex size-8 items-center justify-center rounded-lg bg-sky-400/10 text-sm font-semibold text-sky-300">
                  01
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-white sm:text-base">
                    Sobre você
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Como podemos chamar você?
                  </p>
                </div>
              </div>
              <label htmlFor="participant-name" className="mb-2 block text-sm font-medium text-slate-300">
                Nome do participante <span className="text-emerald-300">*</span>
              </label>
              <input
                id="participant-name"
                name="participantName"
                type="text"
                autoComplete="name"
                required
                value={draft.name}
                onChange={(event) => {
                  setDraft((current) => ({ ...current, name: event.target.value }));
                }}
                placeholder="Digite seu nome"
                className={controlClass}
              />
              <PlayerProfile embedded />
            </section>

            <section className="rounded-2xl border border-white/[0.08] bg-[#0c1929]/75 p-5 sm:p-7">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-400/10 text-sm font-semibold text-emerald-300">
                  02
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-white sm:text-base">
                    Seu capital disponível
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Quanto você quer usar na simulação?
                  </p>
                </div>
              </div>
              {draft.classroomSettings ? (
                <div className="rounded-xl border border-sky-300/20 bg-sky-300/[0.05] p-4">
                  <p className="text-xs font-medium text-sky-200">
                    Capital configurado para esta turma
                  </p>
                  <p className="mt-1 text-lg font-semibold text-white">
                    {classroomCapitalFormatter.format(
                      draft.classroomSettings.initialCapitalCents / 100,
                    )}
                  </p>
                </div>
              ) : (
                <fieldset>
                  <legend className="mb-3 text-sm font-medium text-slate-300">
                    Capital disponível para investir{" "}
                    <span className="text-emerald-300">*</span>
                  </legend>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {capitalOptions.map((option) => {
                      const isSelected = draft.capitalChoice === option.value;
                      return (
                        <label
                          key={option.value}
                          className={`flex min-h-12 cursor-pointer items-center justify-center rounded-xl border px-3 text-sm font-medium transition ${
                            isSelected
                              ? "border-emerald-300/50 bg-emerald-300/[0.08] text-emerald-200"
                              : "border-white/[0.08] bg-white/[0.02] text-slate-300 hover:border-white/20 hover:bg-white/[0.045]"
                          }`}
                        >
                          <input
                            className="sr-only"
                            type="radio"
                            name="capital"
                            value={option.value}
                            checked={isSelected}
                            onChange={() => {
                              setDraft((current) => ({
                                ...current,
                                capitalChoice: option.value,
                              }));
                            }}
                          />
                          {option.label}
                        </label>
                      );
                    })}
                    <label
                      className={`flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 text-sm font-medium transition ${
                        draft.capitalChoice === "outro"
                          ? "border-emerald-300/50 bg-emerald-300/[0.08] text-emerald-200"
                          : "border-white/[0.08] bg-white/[0.02] text-slate-300 hover:border-white/20 hover:bg-white/[0.045]"
                      }`}
                    >
                      <input
                        className="sr-only"
                        type="radio"
                        name="capital"
                        value="outro"
                        checked={draft.capitalChoice === "outro"}
                        onChange={() => {
                          setDraft((current) => ({
                            ...current,
                            capitalChoice: "outro",
                          }));
                        }}
                      />
                      Outro valor
                    </label>
                  </div>
                </fieldset>
              )}
              {!draft.classroomSettings && draft.capitalChoice === "outro" && (
                <div className="mt-4 max-w-sm">
                  <label htmlFor="custom-capital" className="mb-2 block text-sm font-medium text-slate-300">
                    Informe o capital (R$) <span className="text-emerald-300">*</span>
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-sm text-slate-500">
                      R$
                    </span>
                    <input
                      id="custom-capital"
                      name="customCapital"
                      type="number"
                      inputMode="decimal"
                      min="0.01"
                      step="any"
                      required
                      value={draft.customCapital}
                      onChange={(event) => {
                        setDraft((current) => ({
                          ...current,
                          customCapital: event.target.value,
                        }));
                      }}
                      placeholder="Ex.: 75.000"
                      className={`${controlClass} pl-12`}
                    />
                  </div>
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-white/[0.08] bg-[#0c1929]/75 p-5 sm:p-7">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex size-8 items-center justify-center rounded-lg bg-violet-400/10 text-sm font-semibold text-violet-300">
                  03
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-white sm:text-base">
                    Seu perfil de investidor
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Escolha a descrição que mais combina com você.
                  </p>
                </div>
              </div>
              <fieldset>
                <legend className="sr-only">Perfil do investidor</legend>
                <div className="grid gap-3 md:grid-cols-3">
                  {profiles.map((option) => {
                    const isSelected = draft.profile === option.value;
                    return (
                      <label
                        key={option.value}
                        className={`flex cursor-pointer gap-3 rounded-xl border p-4 transition ${
                          isSelected
                            ? option.selected
                            : "border-white/[0.08] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.045]"
                        }`}
                      >
                        <input
                          className="sr-only"
                          type="radio"
                          name="profile"
                          value={option.value}
                          checked={isSelected}
                          onChange={() => {
                            setDraft((current) => ({
                              ...current,
                              profile: option.value,
                            }));
                          }}
                        />
                        <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.05] text-lg ${option.tone}`} aria-hidden="true">
                          {option.icon}
                        </span>
                        <span>
                          <span className="block text-sm font-semibold text-slate-100">
                            {option.name}
                          </span>
                          <span className="mt-1 block text-xs leading-5 text-slate-400">
                            {option.description}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            </section>

            <section className="rounded-2xl border border-white/[0.08] bg-[#0c1929]/75 p-5 sm:p-7">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex size-8 items-center justify-center rounded-lg bg-amber-400/10 text-sm font-semibold text-amber-300">
                  04
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-white sm:text-base">
                    Seu objetivo e horizonte
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    O que você quer alcançar e em quanto tempo?
                  </p>
                </div>
              </div>

              <fieldset>
                <legend className="mb-3 text-sm font-medium text-slate-300">
                  Objetivo financeiro <span className="text-emerald-300">*</span>
                </legend>
                <div className="flex flex-wrap gap-2">
                  {objectives.map((option) => {
                    const isSelected = draft.objective === option;
                    return (
                      <label
                        key={option}
                        className={`cursor-pointer rounded-full border px-3.5 py-2 text-xs font-medium transition sm:text-sm ${
                          isSelected
                            ? "border-sky-300/40 bg-sky-300/[0.08] text-sky-200"
                            : "border-white/[0.08] bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-slate-200"
                        }`}
                      >
                        <input
                          className="sr-only"
                          type="radio"
                          name="objective"
                          value={option}
                          checked={isSelected}
                          onChange={() => {
                            setDraft((current) => ({
                              ...current,
                              objective: option,
                            }));
                          }}
                        />
                        {option}
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset className="mt-6">
                <legend className="mb-3 text-sm font-medium text-slate-300">
                  Horizonte do investimento{" "}
                  <span className="text-emerald-300">*</span>
                </legend>
                <div className="grid gap-3 sm:grid-cols-3">
                  {horizons.map((option) => {
                    const isSelected = draft.horizon === option.value;
                    return (
                      <label
                        key={option.value}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                          isSelected
                            ? "border-emerald-300/40 bg-emerald-300/[0.07]"
                            : "border-white/[0.08] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.045]"
                        }`}
                      >
                        <input
                          className="sr-only"
                          type="radio"
                          name="horizon"
                          value={option.value}
                          checked={isSelected}
                          onChange={() => {
                            setDraft((current) => ({
                              ...current,
                              horizon: option.value,
                            }));
                          }}
                        />
                        <span className={`size-4 shrink-0 rounded-full border ${isSelected ? "border-emerald-300 bg-emerald-300 shadow-[inset_0_0_0_3px_#0c1929]" : "border-slate-600"}`} />
                        <span>
                          <span className="block text-sm font-medium text-slate-200">
                            {option.title}
                          </span>
                          <span className="mt-0.5 block text-xs text-slate-500">
                            {option.detail}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            </section>

            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
              <Link
                href="/"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/10 px-5 text-sm font-medium text-slate-300 transition hover:border-white/20 hover:bg-white/[0.04] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400"
              >
                <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden="true">
                  <path d="M16 10H4m5 5-5-5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Voltar
              </Link>
              <button
                type="submit"
                disabled={!isFormValid}
                className="group inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-emerald-400 px-6 text-sm font-semibold text-[#07111f] shadow-lg shadow-emerald-500/10 transition hover:bg-emerald-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400 disabled:shadow-none disabled:hover:bg-slate-700"
              >
                Receber minha missão
                <svg viewBox="0 0 20 20" fill="none" className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true">
                  <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </form>

          <Footer
            className="mt-8"
            note="Simulação 100% educacional com dados fictícios."
          />
        </div>
      </div>
    </main>
  );
}
