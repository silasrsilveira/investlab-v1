"use client";

import { useState } from "react";
import { ACHIEVEMENTS } from "../lib/achievementSystem";
import {
  INVESTMENT_PROFILE_RULES,
  isInvestmentProfile,
} from "../lib/investment-categories";
import { formatCurrencyFromCents, formatPercentage } from "../lib/portfolio-allocation";
import type { ChallengeDraft } from "../lib/challenge-draft";
import type { JourneyReport } from "../types/report";
import { PLAYER_AVATARS, PLAYER_LEVELS } from "./PlayerProfile";

const PROFILE_LABELS: Record<string, string> = {
  conservador: "Conservador",
  moderado: "Moderado",
  arrojado: "Arrojado",
};

function roundedRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

function drawWrappedText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 2,
) {
  const words = text.split(/\s+/);
  let line = "";
  let lineCount = 0;
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (context.measureText(candidate).width > maxWidth && line) {
      context.fillText(line, x, y + lineCount * lineHeight);
      line = word;
      lineCount += 1;
      if (lineCount >= maxLines) {
        context.fillText(`${line.slice(0, 40)}…`, x, y + lineCount * lineHeight);
        return;
      }
    } else {
      line = candidate;
    }
  }
  if (line && lineCount < maxLines) {
    context.fillText(line, x, y + lineCount * lineHeight);
  }
}

function safeFileName(value: string) {
  const normalized = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return normalized || "investidor";
}

function drawInvestorCard(
  canvas: HTMLCanvasElement,
  values: {
    avatar: string;
    codename: string;
    level: string;
    title: string;
    initialCapital: string;
    finalPatrimony: string;
    returnPercent: string;
    xp: string;
    initialQuiz: string;
    finalQuiz: string;
    profile: string;
    profileAssessment: string;
    maxVariableExposure: string;
    variableLimit: string;
    maxConcentration: string;
    concentrationLimit: string;
    negativePeriodSells: number;
    medals: Array<{ icon: string; title: string }>;
  },
) {
  const context = canvas.getContext("2d");
  if (!context) return false;

  const width = 1080;
  const height = 1400;
  canvas.width = width;
  canvas.height = height;

  const background = context.createLinearGradient(0, 0, width, height);
  background.addColorStop(0, "#071326");
  background.addColorStop(1, "#101d31");
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);

  context.strokeStyle = "rgba(224, 185, 102, 0.6)";
  context.lineWidth = 3;
  roundedRect(context, 28, 28, width - 56, height - 56, 32);
  context.stroke();

  context.fillStyle = "#e0b966";
  context.font = "700 20px Arial, sans-serif";
  context.letterSpacing = "4px";
  context.fillText("INVESTLAB  /  CARD DO INVESTIDOR", 68, 91);
  context.letterSpacing = "0px";

  roundedRect(context, 60, 120, 960, 208, 24);
  context.fillStyle = "rgba(255,255,255,0.04)";
  context.fill();
  context.strokeStyle = "rgba(255,255,255,0.1)";
  context.lineWidth = 1;
  context.stroke();

  context.beginPath();
  context.arc(162, 224, 66, 0, Math.PI * 2);
  context.fillStyle = "rgba(224,185,102,0.13)";
  context.fill();
  context.font = "76px Arial, sans-serif";
  context.textAlign = "center";
  context.fillStyle = "#ffffff";
  context.fillText(values.avatar, 162, 250);
  context.textAlign = "left";
  context.fillStyle = "#ffffff";
  context.font = "700 42px Arial, sans-serif";
  drawWrappedText(context, values.codename, 260, 205, 710, 48, 1);
  context.fillStyle = "#e0b966";
  context.font = "600 25px Arial, sans-serif";
  context.fillText(values.level, 260, 253);
  context.fillStyle = "#a9b5c8";
  context.font = "20px Arial, sans-serif";
  context.fillText(values.title || "NÍVEL DO INVESTIDOR", 260, 291);

  const metricCards = [
    { label: "PATRIMÔNIO INICIAL", value: values.initialCapital },
    { label: "PATRIMÔNIO FINAL", value: values.finalPatrimony },
    { label: "RENTABILIDADE", value: values.returnPercent },
  ];
  metricCards.forEach((metric, index) => {
    const x = 60 + index * 324;
    roundedRect(context, x, 354, 304, 156, 18);
    context.fillStyle = "rgba(255,255,255,0.045)";
    context.fill();
    context.fillStyle = "#a9b5c8";
    context.font = "600 17px Arial, sans-serif";
    context.fillText(metric.label, x + 20, 393);
    context.fillStyle = "#ffffff";
    context.font = "700 28px Arial, sans-serif";
    drawWrappedText(context, metric.value, x + 20, 445, 264, 34, 2);
  });

  context.fillStyle = "rgba(224,185,102,0.08)";
  roundedRect(context, 60, 532, 456, 124, 18);
  context.fill();
  roundedRect(context, 532, 532, 488, 124, 18);
  context.fill();
  context.fillStyle = "#a9b5c8";
  context.font = "600 17px Arial, sans-serif";
  context.fillText("XP ACUMULADO", 84, 572);
  context.fillText("QUIZ · INICIAL  →  FINAL", 556, 572);
  context.fillStyle = "#e0b966";
  context.font = "700 34px Arial, sans-serif";
  context.fillText(`${values.xp} XP`, 84, 620);
  context.fillStyle = "#ffffff";
  context.font = "700 28px Arial, sans-serif";
  context.fillText(`${values.initialQuiz}  →  ${values.finalQuiz}`, 556, 620);

  context.fillStyle = "#e0b966";
  context.font = "700 18px Arial, sans-serif";
  context.letterSpacing = "3px";
  context.fillText("PERFIL DECLARADO × COMPORTAMENTO OBSERVADO", 68, 714);
  context.letterSpacing = "0px";
  context.fillStyle = "#ffffff";
  context.font = "700 28px Arial, sans-serif";
  context.fillText(values.profile, 68, 761);
  context.fillStyle = "#c5cfdd";
  context.font = "20px Arial, sans-serif";
  context.fillText(
    `Exposição variável: ${values.maxVariableExposure} (referência ${values.variableLimit})`,
    68,
    808,
  );
  context.fillText(
    `Concentração máxima: ${values.maxConcentration} (limite ${values.concentrationLimit})`,
    68,
    846,
  );
  context.fillText(
    `Vendas em períodos negativos: ${values.negativePeriodSells}`,
    68,
    884,
  );
  context.fillStyle = "#e0b966";
  context.font = "600 21px Arial, sans-serif";
  drawWrappedText(context, values.profileAssessment, 68, 932, 920, 30, 2);

  context.fillStyle = "#e0b966";
  context.font = "700 18px Arial, sans-serif";
  context.letterSpacing = "3px";
  context.fillText(`MEDALHAS CONQUISTADAS · ${values.medals.length}`, 68, 1031);
  context.letterSpacing = "0px";
  values.medals.slice(0, 6).forEach((medal, index) => {
    const column = index % 2;
    const row = Math.floor(index / 2);
    const x = 68 + column * 480;
    const y = 1085 + row * 76;
    context.fillStyle = "#e0b966";
    context.font = "29px Arial, sans-serif";
    context.fillText(medal.icon, x, y);
    context.fillStyle = "#ffffff";
    context.font = "600 19px Arial, sans-serif";
    drawWrappedText(context, medal.title, x + 48, y - 5, 400, 23, 2);
  });

  context.fillStyle = "#8795aa";
  context.font = "17px Arial, sans-serif";
  context.fillText("Simulação educativa. Resultados passados não garantem resultados futuros.", 68, 1330);
  return true;
}

export default function InvestorCard({ draft, report }: { draft: ChallengeDraft; report: JourneyReport }) {
  const [exportError, setExportError] = useState("");
  const [isExporting, setIsExporting] = useState(false);
  const avatar =
    PLAYER_AVATARS.find((item) => item.id === draft.avatarId) ??
    PLAYER_AVATARS[0];
  const level =
    PLAYER_LEVELS.reduce(
      (current, item, index) => (draft.xp >= item.minXp ? index : current),
      0,
    );
  const medals = ACHIEVEMENTS.filter((item) =>
    draft.achievements.includes(item.id),
  );
  const profileRule = isInvestmentProfile(draft.profile)
    ? INVESTMENT_PROFILE_RULES[draft.profile]
    : null;
  const hasProfile = profileRule !== null;
  const allocationTotal = profileRule
    ? Object.values(profileRule.allocation).reduce(
        (total, value) => total + value,
        0,
      )
    : 0;
  const expectedVariableExposure =
    profileRule && allocationTotal > 0
      ? (profileRule.allocation.variableIncome / allocationTotal) * 100
      : 0;
  const variableExposureLimit = expectedVariableExposure + 10;
  const variableExposureAligned =
    report.maxVariableExposurePercent <= variableExposureLimit;
  const concentrationAligned =
    profileRule !== null &&
    report.maxIndividualConcentrationPercent <=
      profileRule.maxAssetConcentrationPercent;
  const aligned = variableExposureAligned && concentrationAligned;
  const negativePeriodSells = report.replay.filter(
    (step) =>
      step.snapshot.variationPercent < 0 && step.decision?.type === "SELL",
  ).length;
  const assessment = !profileRule
    ? "Perfil não informado; estes indicadores ajudam a refletir sobre risco e diversificação."
    : aligned
      ? "Nos indicadores avaliados, a exposição e a concentração ficaram dentro das referências do perfil declarado."
      : `A exposição ou a concentração ultrapassou a referência do perfil declarado. Use isso como ponto de reflexão, não como avaliação.`;
  const profileLabel = PROFILE_LABELS[draft.profile] ?? "Não informado";
  const name = draft.codename.trim() || draft.name.trim() || "Investidor";
  const displayValues = {
    avatar: avatar.emoji,
    codename: name,
    level: PLAYER_LEVELS[level].name,
    title: draft.achievements.includes("investlab-legend")
      ? "TÍTULO · Lenda do InvestLab"
      : "",
    initialCapital: formatCurrencyFromCents(report.initialCapitalCents),
    finalPatrimony: formatCurrencyFromCents(report.finalPatrimonyCents),
    returnPercent: `${report.returnPercent >= 0 ? "+" : ""}${formatPercentage(report.returnPercent)}`,
    xp: draft.xp.toLocaleString("pt-BR"),
    initialQuiz: report.quiz.initialScore === null ? "—" : `${report.quiz.initialScore}%`,
    finalQuiz: report.quiz.finalScore === null ? "—" : `${report.quiz.finalScore}%`,
    profile: profileLabel,
    profileAssessment: assessment,
    maxVariableExposure: formatPercentage(report.maxVariableExposurePercent),
    variableLimit: hasProfile ? `≤ ${formatPercentage(variableExposureLimit)}` : "—",
    maxConcentration: formatPercentage(report.maxIndividualConcentrationPercent),
    concentrationLimit: profileRule
      ? `≤ ${formatPercentage(profileRule.maxAssetConcentrationPercent)}`
      : "—",
    negativePeriodSells,
    medals: medals.map(({ icon, title }) => ({ icon, title })),
  };

  function downloadPng() {
    setExportError("");
    setIsExporting(true);
    const canvas = document.createElement("canvas");
    const drawn = drawInvestorCard(canvas, displayValues);
    if (!drawn) {
      setExportError("Não foi possível gerar a imagem neste navegador.");
      setIsExporting(false);
      return;
    }
    canvas.toBlob((blob) => {
      if (!blob) {
        setExportError("Não foi possível gerar o arquivo PNG. Tente novamente.");
        setIsExporting(false);
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `investlab-card-${safeFileName(name)}.png`;
      link.click();
      URL.revokeObjectURL(url);
      setIsExporting(false);
    }, "image/png");
  }

  return (
    <SectionCard
      title="Seu Card do Investidor"
      eyebrow="CONQUISTAS DA JORNADA"
    >
      <div className="overflow-hidden rounded-2xl border border-[#d6b361]/50 bg-gradient-to-br from-[#071326] via-[#101d31] to-[#17243a] p-5 shadow-xl shadow-black/20 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#d6b361]/25 pb-5">
          <div className="flex min-w-0 items-center gap-4">
            <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl border border-[#d6b361]/40 bg-[#d6b361]/10 text-4xl">
              {avatar.emoji}
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold tracking-[0.2em] text-[#e2c47f]">
                INVESTLAB · INVESTIDOR
              </p>
              <h3 className="mt-1 break-words text-xl font-bold text-white sm:text-2xl">
                {name}
              </h3>
              <p className="mt-1 text-sm font-medium text-[#e2c47f]">
                {PLAYER_LEVELS[level].name}
              </p>
              {displayValues.title && (
                <p className="mt-1 text-xs font-semibold text-amber-200">
                  👑 {displayValues.title.replace("TÍTULO · ", "")}
                </p>
              )}
            </div>
          </div>
          <div className="rounded-xl border border-[#d6b361]/25 bg-black/15 px-4 py-3">
            <p className="text-[10px] font-semibold tracking-widest text-[#c5b27e]">XP</p>
            <p className="mt-1 text-xl font-bold text-[#f0d99f]">
              {draft.xp.toLocaleString("pt-BR")}
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <CardMetric label="Patrimônio inicial" value={displayValues.initialCapital} />
          <CardMetric label="Patrimônio final" value={displayValues.finalPatrimony} />
          <CardMetric label="Rentabilidade acumulada" value={displayValues.returnPercent} />
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <CardMetric
            label="Quiz inicial"
            value={displayValues.initialQuiz}
          />
          <CardMetric
            label="Quiz final"
            value={displayValues.finalQuiz}
          />
        </div>

        <div className="mt-5 rounded-xl border border-white/10 bg-black/10 p-4">
          <p className="text-[10px] font-bold tracking-[0.16em] text-[#e2c47f]">
            PERFIL DECLARADO · {profileLabel.toUpperCase()}
          </p>
          <p className="mt-2 text-sm font-semibold text-white">{assessment}</p>
          <div className="mt-3 grid gap-2 text-xs leading-5 text-slate-300 sm:grid-cols-2">
            <p>
              Maior exposição à renda variável:{" "}
              <strong className="text-white">{displayValues.maxVariableExposure}</strong>
              {profileRule && (
                <> · referência: {displayValues.variableLimit}</>
              )}
            </p>
            <p>
              Concentração máxima em um ativo:{" "}
              <strong className="text-white">{displayValues.maxConcentration}</strong>
              {profileRule && (
                <> · limite do perfil: {displayValues.concentrationLimit}</>
              )}
            </p>
            <p className="sm:col-span-2">
              Vendas registradas em períodos negativos:{" "}
              <strong className="text-white">{negativePeriodSells}</strong>
              <span className="text-slate-400">
                {" "}— observação educativa, não uma classificação de acerto ou erro.
              </span>
            </p>
          </div>
          {profileRule && (
            <p className="mt-3 text-[11px] leading-5 text-slate-400">
              A comparação considera o pico de exposição durante a simulação
              (alocação de referência do perfil + 10 pontos percentuais) e o
              limite de concentração definido para o perfil. Não mede se uma
              decisão foi certa ou errada.
            </p>
          )}
        </div>

        <div className="mt-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h4 className="text-sm font-bold text-[#f0d99f]">Medalhas conquistadas</h4>
            <span className="text-xs text-slate-400">{medals.length} desbloqueada(s)</span>
          </div>
          {medals.length > 0 ? (
            <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {medals.map((medal) => (
                <li
                  key={medal.id}
                  className="flex min-w-0 items-center gap-2 rounded-lg border border-[#d6b361]/20 bg-[#d6b361]/[0.06] px-3 py-2"
                >
                  <span className="text-xl" aria-hidden="true">{medal.icon}</span>
                  <span className="text-xs font-medium text-slate-200">{medal.title}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-slate-400">Nenhuma medalha conquistada ainda.</p>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={downloadPng}
          disabled={isExporting}
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#d6b361] px-5 text-sm font-bold text-[#101827] transition hover:bg-[#e6c878] disabled:cursor-wait disabled:opacity-70"
        >
          {isExporting ? "Gerando imagem..." : "Baixar Card como PNG"}
        </button>
        <p className="text-xs leading-5 text-slate-500">
          O card é gerado neste dispositivo, sem enviar seus dados.
        </p>
      </div>
      {exportError && (
        <p role="alert" className="mt-2 text-xs text-rose-300">
          {exportError}
        </p>
      )}
    </SectionCard>
  );
}

function SectionCard({
  title,
  eyebrow,
  children,
}: {
  title: string;
  eyebrow: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-7" aria-label={title}>
      <p className="text-[10px] font-semibold tracking-[0.16em] text-[#e2c47f]">{eyebrow}</p>
      <h2 className="mt-1 text-lg font-semibold text-white">{title}</h2>
      {children}
    </section>
  );
}

function CardMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-xl border border-white/10 bg-black/10 p-3 sm:p-4">
      <p className="text-[10px] text-slate-400">{label}</p>
      <p className="mt-1 break-words text-sm font-bold text-white sm:text-base">{value}</p>
    </div>
  );
}
