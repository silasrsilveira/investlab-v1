import { Suspense } from "react";
import { redirect } from "next/navigation";
import BrandLogo from "../components/BrandLogo";
import { PARTICIPANT_STATUS_LABELS, type Classroom, type ClassroomParticipant } from "../lib/classroomTypes";
import { formatCurrencyFromCents } from "../lib/portfolio-allocation";
import { getAuthenticatedUser, isSupabaseConfigured } from "../lib/supabase/server";
import { signOutAction } from "../acesso/actions";
import SupabaseSetupNotice from "../components/SupabaseSetupNotice";
import ResetForeignStudentDraft from "../components/ResetForeignStudentDraft";
import AccountManagementForm from "../components/AccountManagementForm";
import ClassroomForm from "./ClassroomForm";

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

  let participants: ClassroomParticipant[] = [];
  if (classrooms.length > 0) {
    const { data: participantRows, error: participantsError } = await supabase
      .from("classroom_participants")
      .select("classroom_id, student_id, display_name, status, joined_at, updated_at")
      .in("classroom_id", classrooms.map((classroom) => classroom.id))
      .order("joined_at", { ascending: true });
    if (participantsError) {
      throw new Error(`Não foi possível carregar os participantes: ${participantsError.message}`);
    }
    participants = participantRows ?? [];
  }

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
                        {classParticipants.map((participant) => (
                          <li key={participant.student_id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                            <span className="text-sm font-medium text-slate-200">{participant.display_name}</span>
                            <span className={`rounded-full px-3 py-1 text-[11px] font-medium ${
                              participant.status === "completed"
                                ? "bg-emerald-300/10 text-emerald-200"
                                : participant.status === "in_progress"
                                  ? "bg-amber-300/10 text-amber-200"
                                  : "bg-slate-300/10 text-slate-300"
                            }`}>
                              {PARTICIPANT_STATUS_LABELS[participant.status]}
                            </span>
                          </li>
                        ))}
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
