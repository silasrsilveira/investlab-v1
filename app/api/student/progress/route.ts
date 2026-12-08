import { NextResponse, type NextRequest } from "next/server";
import {
  isStudentProgressSummary,
  type StudentProgressSummary,
} from "../../../lib/studentProgressSummary";
import {
  getAuthenticatedUser,
  isSupabaseConfigured,
} from "../../../lib/supabase/server";
import type { ParticipantStatus } from "../../../lib/classroomTypes";

const VALID_STATUSES: ParticipantStatus[] = [
  "not_started",
  "in_progress",
  "completed",
];
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface ProgressRequest {
  status: ParticipantStatus;
  classroomId: string;
  ownerId: string;
  summary: StudentProgressSummary;
}

function isProgressRequest(value: unknown): value is ProgressRequest {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const request = value as Record<string, unknown>;
  return (
    typeof request.status === "string" &&
    VALID_STATUSES.includes(request.status as ParticipantStatus) &&
    typeof request.classroomId === "string" &&
    UUID_PATTERN.test(request.classroomId) &&
    typeof request.ownerId === "string" &&
    UUID_PATTERN.test(request.ownerId) &&
    isStudentProgressSummary(request.summary)
  );
}

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "A sincronização de progresso não está configurada." },
      { status: 503 },
    );
  }

  const rawBody = await request.text();
  if (new TextEncoder().encode(rawBody).byteLength > 40_000) {
    return NextResponse.json(
      { error: "O resumo de progresso excede o limite permitido." },
      { status: 413 },
    );
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json(
      { error: "O pedido de sincronização é inválido." },
      { status: 400 },
    );
  }
  if (!isProgressRequest(payload)) {
    return NextResponse.json(
      { error: "Dados de progresso inválidos." },
      { status: 400 },
    );
  }

  const { supabase, user, role } = await getAuthenticatedUser();
  if (!user || role !== "student") {
    return NextResponse.json(
      { error: "É necessário entrar como aluno para sincronizar o progresso." },
      { status: 401 },
    );
  }
  if (payload.ownerId !== user.id) {
    return NextResponse.json(
      { error: "O progresso não pertence à sessão autenticada." },
      { status: 403 },
    );
  }

  const { data, error } = await supabase.rpc("save_student_progress_summary", {
    p_classroom_id: payload.classroomId,
    p_status: payload.status,
    p_progress_summary: payload.summary,
  });
  if (error || data !== true) {
    return NextResponse.json(
      { error: "Não foi possível salvar o progresso da turma." },
      { status: 503 },
    );
  }

  return NextResponse.json({ synced: true });
}
