import type { ClassroomSettings } from "./classroomTypes";

export type StudentAccessRole = "admin" | "teacher" | "student";

export type StudentAccessDecision =
  | { allowed: true; userId: string; classroomSettings: ClassroomSettings }
  | { allowed: false; redirectTo: string };

export function decideStudentJourneyAccess({
  configured,
  userId,
  role,
  participantClassroomId,
  classroomSettings,
}: {
  configured: boolean;
  userId: string | null;
  role: StudentAccessRole | null;
  participantClassroomId: string | null;
  classroomSettings: ClassroomSettings | null;
}): StudentAccessDecision {
  if (!configured) {
    return { allowed: false, redirectTo: "/acesso?erro=supabase" };
  }
  if (!userId || !role) {
    return { allowed: false, redirectTo: "/acesso" };
  }
  if (role !== "student") {
    return {
      allowed: false,
      redirectTo: role === "admin" ? "/admin" : "/professor",
    };
  }
  if (!participantClassroomId || !classroomSettings) {
    return { allowed: false, redirectTo: "/turma?erro=sem-turma" };
  }
  if (classroomSettings.id !== participantClassroomId) {
    return { allowed: false, redirectTo: "/turma?erro=sem-turma" };
  }
  return { allowed: true, userId, classroomSettings };
}
