export type ParticipantStatus = "not_started" | "in_progress" | "completed";

export interface Classroom {
  id: string;
  name: string;
  initial_capital_cents: number;
  duration_years: number;
  seed: string;
  created_at: string;
}

export interface ClassroomSettings {
  id: string;
  name: string;
  initialCapitalCents: number;
  durationYears: number;
  seed: string;
}

export interface ClassroomParticipant {
  classroom_id: string;
  student_id: string;
  display_name: string;
  status: ParticipantStatus;
  joined_at: string;
  updated_at: string;
}

export const PARTICIPANT_STATUS_LABELS: Record<ParticipantStatus, string> = {
  not_started: "Não iniciado",
  in_progress: "Em andamento",
  completed: "Concluído",
};
