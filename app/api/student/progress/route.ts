import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, getAuthenticatedUser } from "../../../lib/supabase/server";
import type { ParticipantStatus } from "../../../lib/classroomTypes";

const VALID_STATUSES: ParticipantStatus[] = [
  "not_started",
  "in_progress",
  "completed",
];

function isParticipantStatus(value: string | null): value is ParticipantStatus {
  return value !== null && VALID_STATUSES.some((status) => status === value);
}

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ synced: false });
  }

  const status = request.headers.get("x-investlab-status");
  if (!isParticipantStatus(status)) {
    return NextResponse.json(
      { error: "Status de progresso inválido." },
      { status: 400 },
    );
  }

  const { supabase, user, role } = await getAuthenticatedUser();
  if (!user || role !== "student") {
    return NextResponse.json({ synced: false });
  }

  const { data, error } = await supabase
    .from("classroom_participants")
    .update({ status })
    .eq("student_id", user.id)
    .select("student_id");
  if (error) {
    return NextResponse.json(
      { error: "Não foi possível atualizar o status da turma." },
      { status: 503 },
    );
  }

  return NextResponse.json({ synced: (data?.length ?? 0) > 0 });
}
