import { Suspense } from "react";
import { redirect } from "next/navigation";
import BrandLogo from "../components/BrandLogo";
import { PARTICIPANT_STATUS_LABELS, type Classroom, type ClassroomParticipant } from "../lib/classroomTypes";
import { formatCurrencyFromCents } from "../lib/portfolio-allocation";
import { getAuthenticatedUser, isSupabaseConfigured } from "../lib/supabase/server";
import {
  getRiskAdjustedReturn,
  isStudentProgressSummary,
  type StudentProgressSummary,
} from "../lib/studentProgressSummary";
import { ACHIEVEMENTS } from "../lib/achievementSystem";
import { CAMPAIGN_MISSIONS } from "../lib/missionCampaign";
import { PLAYER_LEVELS } from "../lib/playerLevels";
import { formatPercentage } from "../lib/portfolio-allocation";
import { signOutAction } from "../acesso/actions";
import SupabaseSetupNotice from "../components/SupabaseSetupNotice";
import ResetForeignStudentDraft from "../components/ResetForeignStudentDraft";
import AccountManagementForm from "../components/AccountManagementForm";
import ClassroomForm from "./ClassroomForm";

type ProgressParticipant = ClassroomParticipant & {
  progress_summary: unknown;
};

interface TrackedParticipant {
  participant: ProgressParticipant;
  summary: StudentProgressSummary;
}

export default function ProfessorPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <ProfessorDashboard />
    </Suspense>
  );
}

async function ProfessorDashboard() {
  if (!isSupabaseConfigured()) return <SupabaseSetupNotice />;
  const { supabase, user, role } = await getAuthenticatedUser();
  if (!user) redirect("/acesso");
  if (role !== "teacher") {
    redirect(role === "admin" ? "/admin" : role === "student" ? "/turma" : "/acesso");
  }

  const { data: classRows, error: classesError } = await supabase
    .from("classrooms")
    .select("id, name, initial_capital_cents, duration_years, seed, created_at")
    .order("created_at", { ascending: false });
  if (classesError) throw new Error(`Não foi possível carregar as turmas: ${classesError.message}`);
  const classrooms: Classroom[] = classRows ?? [];

  let participants: ProgressParticipant[] = [];
  if (classrooms.length > 0) {
    const { data: participantRows, error: participantsError } = await supabase
      .from("classroom_participants")
      .select("classroom_id, student_id, display_name, status, joined_at, updated_at, progress_summary")
      .in("classroom_id", classrooms.map((classroom) => classroom.id))
      .order("joined_at", { ascending: true });
    if (participantsError) {
      throw new Error(`Não foi possível carregar os participantes: ${participantsError.message}`);
    }
    participants = participantRows ?? [];
  }

  const trackedParticipants: TrackedParticipant[] = participants.flatMap(
    (participant) =>
      isStudentProgressSummary(participant.progress_summary)
        ? [{ participant, summary: participant.progress_summary }]
        : [],
  );
  const activeParticipants = trackedParticipants.filter(
    ({ summary }) => summary.initialCapitalCents > 0,
  );
  const riskControlScore = (summary: StudentProgressSummary) =>
    Math.max(
      0,
      100 -
        (summary.maxConcentrationPercent * 0.7 +
          summary.maxDrawdownPercent * 0.3),
    );

  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-6 text-slate-100 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div className="flex items-center gap-4">
            <BrandLogo />
            <span className="hidden rounded-full border border-sky-300/20 bg-sky-300/[0.06] px-3 py-1.5 text-xs font-medium text-sky-200 sm:inline">
              Painel do Professor
            </span>
          </div>
          <form action={signOutAction}>
            <button type="submit" className="min-h-10 rounded-lg border border-white/10 px-4 text-xs font-semibold text-slate-300 hover:bg-white/[0.04]">
              Sair
            </button>
          </form>
        </header>

        <section className="py-7">
          <p className="text-[10px] font-semibold tracking-[0.2em] text-sky-300">
            ÁREA ADMINISTRATIVA
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
            Turmas e participantes
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
            Crie turmas e acompanhe somente os alunos vinculados a elas. O
            acesso aos dados também é protegido por políticas RLS no banco.
          </p>
        </section>

        <ResetForeignStudentDraft userId={null} />

        <ClassroomForm />
        <AccountManagementForm
          actor="teacher"
          classrooms={classrooms.map(({ id, name }) => ({ id, name }))}
        />

        <section className="mt-8">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.16em] text-sky-300">
                SUAS TURMAS
              </p>
              <h2 className="mt-1 text-lg font-semibold text-white">
                {classrooms.length} turma(s)
              </h2>
            </div>
          </div>
          {trackedParticipants.length > 0 && (
            <section
              aria-labelledby="student-rankings-title"
              className="mt-5 rounded-2xl border border-white/[0.08] bg-[#0c1929]/75 p-5 sm:p-6"
            >
              <h3 id="student-rankings-title" className="text-base font-semibold text-white">
                Rankings educacionais
              </h3>
              <p className="mt-1 text-xs leading-5 text-slate-400">
                Diversificação e controle de risco são avaliados junto com o
                aprendizado, sem premiar apenas rentabilidade.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <Leaderboard
                  title="Pontuação educacional"
                  rows={[...trackedParticipants]
                    .sort((a, b) => b.summary.xp - a.summary.xp)
                    .slice(0, 5)
                    .map(({ participant, summary }) => ({
                      name: participant.display_name,
                      value: `${summary.xp} XP`,
                    }))}
                />
                <Leaderboard
                  title="Diversificação"
                  rows={[...activeParticipants]
                    .sort(
                      (a, b) =>
                        b.summary.diversificationClasses -
                        a.summary.diversificationClasses,
                    )
                    .slice(0, 5)
                    .map(({ participant, summary }) => ({
                      name: participant.display_name,
                      value: `${summary.diversificationClasses} classes`,
                    }))}
                />
                <Leaderboard
                  title="Controle de risco"
                  rows={[...activeParticipants]
                    .sort(
                      (a, b) =>
                        riskControlScore(b.summary) -
                        riskControlScore(a.summary),
                    )
                    .slice(0, 5)
                    .map(({ participant, summary }) => ({
                      name: participant.display_name,
                      value: formatPercentage(riskControlScore(summary)),
                    }))}
                />
                <Leaderboard
                  title="Retorno ajustado ao risco"
                  rows={[...activeParticipants]
                    .sort(
                      (a, b) =>
                        getRiskAdjustedReturn(b.summary) -
                        getRiskAdjustedReturn(a.summary),
                    )
                    .slice(0, 5)
                    .map(({ participant, summary }) => ({
                      name: participant.display_name,
                      value: `${getRiskAdjustedReturn(summary).toFixed(2)}x`,
                    }))}
                />
              </div>
            </section>
          )}
          {classrooms.length > 0 ? (
            <div className="mt-4 space-y-4">
              {classrooms.map((classroom) => {
                const classParticipants = participants.filter(
                  (participant) => participant.classroom_id === classroom.id,
                );
                return (
                  <article key={classroom.id} className="rounded-2xl border border-white/[0.08] bg-[#0c1929]/75 p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-semibold text-white">{classroom.name}</h3>
                        <p className="mt-1 text-xs text-slate-400">
                          Capital inicial: {formatCurrencyFromCents(classroom.initial_capital_cents)}
                          {" · "}Prazo configurado: {classroom.duration_years} anos
                          {" · "}Semente: <span className="font-mono text-slate-300">{classroom.seed}</span>
                        </p>
                      </div>
                      <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300">
                        {classParticipants.length} participante(s)
                      </span>
                    </div>
                    {classParticipants.length > 0 ? (
                      <ul className="mt-4 divide-y divide-white/[0.06] rounded-xl border border-white/[0.07]">
                        {classParticipants.map((participant) => {
                          const summary = isStudentProgressSummary(
                            participant.progress_summary,
                          )
                            ? participant.progress_summary
                            : null;
                          const level =
                            summary &&
                            [...PLAYER_LEVELS]
                              .reverse()
                              .find((item) => summary.xp >= item.minXp)?.name;
                          return (
                            <li
                              key={participant.student_id}
                              className="px-4 py-3"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-sm font-medium text-slate-200">
                                  {participant.display_name}
                                </span>
                                <span className={`rounded-full px-3 py-1 text-[11px] font-medium ${
                                  participant.status === "completed"
                                    ? "bg-emerald-300/10 text-emerald-200"
                                    : participant.status === "in_progress"
                                      ? "bg-amber-300/10 text-amber-200"
                                      : "bg-slate-300/10 text-slate-300"
                                }`}>
                                  {PARTICIPANT_STATUS_LABELS[participant.status]}
                                </span>
                              </div>
                              {summary ? (
                                <div className="mt-3">
                                  <div className="grid gap-2 text-xs text-slate-400 sm:grid-cols-2 lg:grid-cols-4">
                                    <span>
                                      Jornada: {summary.completedMissionIds.length}/9 missões
                                    </span>
                                    <span>
                                      {summary.xp} XP{level ? ` · ${level}` : ""}
                                    </span>
                                    <span>
                                      Medalhas: {summary.achievementIds.length}/{ACHIEVEMENTS.length}
                                    </span>
                                    <span>
                                      Patrimônio: {formatCurrencyFromCents(summary.portfolioValueCents)}
                                    </span>
                                    <span>
                                      Retorno: {formatPercentage(summary.returnPercent)}
                                    </span>
                                    <span>
                                      Quizzes: {summary.initialQuizScore ?? "—"}% → {summary.finalQuizScore ?? "—"}%
                                    </span>
                                    <span>
                                      Diversificação: {summary.diversificationClasses} classes
                                    </span>
                                    <span>
                                      Maior concentração: {formatPercentage(summary.maxConcentrationPercent)}
                                    </span>
                                  </div>
                                  <details className="mt-3">
                                    <summary className="cursor-pointer text-xs font-medium text-sky-300 hover:text-sky-200">
                                      Ver medalhas, missões e decisões
                                    </summary>
                                    <div className="mt-3 space-y-3 rounded-lg bg-black/15 p-3">
                                      <p className="text-xs text-slate-300">
                                        Missões: {summary.completedMissionIds
                                          .map((id) => CAMPAIGN_MISSIONS.find((mission) => mission.id === id)?.title)
                                          .filter(Boolean)
                                          .join(", ") || "Nenhuma concluída"}
                                      </p>
                                      <p className="text-xs text-slate-300">
                                        Medalhas: {summary.achievementIds
                                          .map((id) => ACHIEVEMENTS.find((achievement) => achievement.id === id)?.title)
                                          .filter(Boolean)
                                          .join(", ") || "Nenhuma conquistada"}
                                      </p>
                                      {summary.decisions.length > 0 ? (
                                        <ul className="space-y-2">
                                          {summary.decisions.map((decision, index) => (
                                            <li key={`${decision.periodLabel}-${index}`} className="border-t border-white/[0.06] pt-2 text-xs text-slate-400">
                                              <p className="font-medium text-slate-300">
                                                {decision.periodLabel}
                                                {decision.eventTitle ? ` · ${decision.eventTitle}` : ""}
                                              </p>
                                              <p className="mt-1">{decision.justification || "Sem justificativa registrada."}</p>
                                            </li>
                                          ))}
                                        </ul>
                                      ) : (
                                        <p className="text-xs text-slate-500">Nenhuma decisão registrada.</p>
                                      )}
                                    </div>
                                  </details>
                                </div>
                              ) : (
                                <p className="mt-2 text-xs text-slate-500">
                                  O progresso detalhado aparecerá quando o aluno
                                  iniciar a jornada e sincronizar seus dados.
                                </p>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="mt-4 rounded-xl border border-dashed border-white/10 px-4 py-5 text-center text-xs text-slate-500">
                        Nenhum participante ingressou nesta turma.
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="mt-4 rounded-2xl border border-dashed border-white/10 p-8 text-center text-sm text-slate-400">
              Crie sua primeira turma para acompanhar os participantes.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}

function Leaderboard({
  title,
  rows,
}: {
  title: string;
  rows: { name: string; value: string }[];
}) {
  return (
    <section className="rounded-xl border border-white/[0.07] bg-black/10 p-3">
      <h4 className="text-xs font-semibold text-slate-200">{title}</h4>
      {rows.length > 0 ? (
        <ol className="mt-2 space-y-2">
          {rows.map((row, index) => (
            <li
              key={`${row.name}-${index}`}
              className="flex items-start justify-between gap-2 text-[11px]"
            >
              <span className="min-w-0 text-slate-400">
                {index + 1}. {row.name}
              </span>
              <span className="shrink-0 font-medium text-sky-200">
                {row.value}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-2 text-[11px] text-slate-500">
          Resultados disponíveis após o início da simulação.
        </p>
      )}
    </section>
  );
}

function DashboardLoading() {
  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-10 text-slate-100">
      <div className="mx-auto max-w-6xl">
        <BrandLogo />
        <p className="mt-8 text-sm text-slate-400" aria-busy="true">
          Validando acesso ao painel...
        </p>
      </div>
    </main>
  );
}
