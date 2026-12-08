import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import StudentDraftScope from "../../components/StudentDraftScope";
import type { ClassroomSettings } from "../classroomTypes";
import { decideStudentJourneyAccess } from "../studentAccessPolicy";
import { roleHome } from "../accountManagement";
import { getAuthenticatedUser, isSupabaseConfigured } from "./server";

export default async function RequireEnrolledStudent({
  children,
}: {
  children: ReactNode;
}) {
  const configured = isSupabaseConfigured();
  if (!configured) redirect("/acesso?erro=supabase");
  const { supabase, user, role } = await getAuthenticatedUser();
  if (!user) redirect("/acesso");
  if (role !== "student") redirect(role ? roleHome(role) : "/acesso");

  const { data: participant, error: participantError } = await supabase
    .from("classroom_participants")
    .select("classroom_id")
    .eq("student_id", user.id)
    .maybeSingle();

  if (participantError) {
    throw new Error(
      `Não foi possível validar seu vínculo com a turma: ${participantError.message}`,
    );
  }
  let classroomSettings: ClassroomSettings | null = null;
  if (participant) {
    const { data: classroom, error: classroomError } = await supabase
      .from("classrooms")
      .select("id, name, initial_capital_cents, duration_years, seed")
      .eq("id", participant.classroom_id)
      .maybeSingle();

    if (classroomError) {
      throw new Error(
        `Não foi possível carregar as configurações da turma: ${classroomError.message}`,
      );
    }
    if (classroom) {
      classroomSettings = {
        id: classroom.id,
        name: classroom.name,
        initialCapitalCents: classroom.initial_capital_cents,
        durationYears: classroom.duration_years,
        seed: classroom.seed,
      };
    }
  }

  const decision = decideStudentJourneyAccess({
    configured,
    userId: user.id,
    role,
    participantClassroomId: participant?.classroom_id ?? null,
    classroomSettings,
  });
  if (!decision.allowed) redirect(decision.redirectTo);

  return (
    <StudentDraftScope
      userId={decision.userId}
      classroomSettings={decision.classroomSettings}
    >
      {children}
    </StudentDraftScope>
  );
}
