import { Suspense } from "react";
import { redirect } from "next/navigation";
import BrandLogo from "../components/BrandLogo";
import { PARTICIPANT_STATUS_LABELS, type Classroom } from "../lib/classroomTypes";
import { formatCurrencyFromCents } from "../lib/portfolio-allocation";
import { getAuthenticatedUser, isSupabaseConfigured } from "../lib/supabase/server";
import SupabaseSetupNotice from "../components/SupabaseSetupNotice";
import StudentDraftScope from "../components/StudentDraftScope";
import ResetForeignStudentDraft from "../components/ResetForeignStudentDraft";
import MissionCampaignPanel from "../components/MissionCampaignPanel";
import PlayerJourneySummary from "../components/PlayerJourneySummary";
import StudentPortfolioDashboard from "../components/StudentPortfolioDashboard";
import AchievementsPanel from "../components/AchievementsPanel";
import JoinClassroomForm from "./JoinClassroomForm";
import StudentSignOutButton from "./StudentSignOutButton";

type SearchParams = Promise<{ erro?: string }>;

export default function StudentClassroomPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<StudentLoading />}>
      <StudentClassroomDashboard searchParams={searchParams} />
    </Suspense>
  );
}

async function StudentClassroomDashboard({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  if (!isSupabaseConfigured()) return <SupabaseSetupNotice />;
  const { supabase, user, role } = await getAuthenticatedUser();
  if (!user) redirect("/acesso");
  if (role !== "student") {
    redirect(role === "admin" ? "/admin" : role === "teacher" ? "/professor" : "/acesso");
  }
  const params = await searchParams;

  const { data: participantRows, error: participantError } = await supabase
    .from("classroom_participants")
    .select("classroom_id, display_name, status")
    .eq("student_id", user.id)
    .order("joined_at", { ascending: false });
  if (participantError) {
    throw new Error(`Não foi possível carregar sua turma: ${participantError.message}`);
  }
  const participants = participantRows ?? [];
  let classrooms: Classroom[] = [];
  if (participants.length > 0) {
    const { data: classroomRows, error: classroomError } = await supabase
      .from("classrooms")
      .select("id, name, initial_capital_cents, duration_years, seed, created_at")
      .in(
        "id",
        participants.map((participant) => participant.classroom_id),
      );
    if (classroomError) {
      throw new Error(`Não foi possível carregar as configurações da turma: ${classroomError.message}`);
    }
    classrooms = classroomRows ?? [];
  }

  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-6 text-slate-100 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-4xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div className="flex items-center gap-4">
            <BrandLogo />
            <span className="hidden rounded-full border border-emerald-300/20 bg-emerald-300/[0.06] px-3 py-1.5 text-xs font-medium text-emerald-200 sm:inline">
              Área do Participante
            </span>
          </div>
          <StudentSignOutButton userId={user.id} />
        </header>

        <section className="py-7">
          <p className="text-[10px] font-semibold tracking-[0.2em] text-emerald-300">
            SUA TURMA
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
            Acompanhe sua atividade
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            A conta de aluno só acessa seu próprio vínculo e as configurações da
            turma em que ingressou.
          </p>
        </section>

        {participants.length === 0 && (
          <ResetForeignStudentDraft userId={user.id} />
        )}

        {participants.length > 0 && (
          <div className="space-y-4">
            {participants.map((participant) => {
              const classroom = classrooms.find(
                (item) => item.id === participant.classroom_id,
              );
              if (!classroom) return null;
              return (
                <section key={classroom.id} className="rounded-2xl border border-emerald-300/20 bg-[#0c1929]/80 p-5 sm:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-400">Participante</p>
                      <h2 className="mt-1 text-xl font-semibold text-white">{participant.display_name}</h2>
                    </div>
                    <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      participant.status === "completed"
                        ? "bg-emerald-300/10 text-emerald-200"
                        : participant.status === "in_progress"
                          ? "bg-amber-300/10 text-amber-200"
                          : "bg-slate-300/10 text-slate-300"
                    }`}>
                      {PARTICIPANT_STATUS_LABELS[participant.status as keyof typeof PARTICIPANT_STATUS_LABELS] ?? "Não iniciado"}
                    </span>
                  </div>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <Setting label="Turma" value={classroom.name} />
                    <Setting label="Capital inicial configurado" value={formatCurrencyFromCents(classroom.initial_capital_cents)} />
                    <Setting label="Prazo configurado" value={`${classroom.duration_years} anos`} />
                    <Setting label="Semente registrada" value={classroom.seed} />
                  </div>
                  <p className="mt-4 text-xs leading-5 text-slate-500">
                    Ao iniciar uma jornada por esta área, o capital e a semente
                    da turma são aplicados. O prazo fica registrado, mas a
                    simulação mantém o horizonte e os cálculos atuais.
                  </p>
                </section>
              );
            })}
            {classrooms[0] && (
              <StudentDraftScope
                userId={user.id}
                classroomSettings={{
                  id: classrooms[0].id,
                  name: classrooms[0].name,
                  initialCapitalCents: classrooms[0].initial_capital_cents,
                  durationYears: classrooms[0].duration_years,
                  seed: classrooms[0].seed,
                }}
              >
                <StudentPortfolioDashboard />
                <section className="mt-6" aria-labelledby="my-journey-title">
                  <h2
                    id="my-journey-title"
                    className="mb-4 text-xl font-semibold text-white"
                  >
                    Minha Jornada
                  </h2>
                  <PlayerJourneySummary />
                  <MissionCampaignPanel
                    participantName={participants[0]?.display_name ?? ""}
                  />
                  <AchievementsPanel />
                </section>
              </StudentDraftScope>
            )}
          </div>
        )}
        {participants.length === 0 && (
          <div className="mt-5">
            <JoinClassroomForm error={params.erro} />
          </div>
        )}
      </div>
    </main>
  );
}

function Setting({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-xl border border-white/[0.08] bg-[#081321]/70 p-4">
      <p className="text-[10px] text-slate-500">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold text-slate-200">{value}</p>
    </div>
  );
}

function StudentLoading() {
  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-10 text-slate-100">
      <div className="mx-auto max-w-4xl">
        <BrandLogo />
        <p className="mt-8 text-sm text-slate-400" aria-busy="true">
          Validando seu acesso...
        </p>
      </div>
    </main>
  );
}
