"use server";

import { randomInt } from "node:crypto";
import { revalidatePath } from "next/cache";
import { getAuthenticatedUser } from "../lib/supabase/server";

export interface ClassroomActionState {
  error?: string;
  createdCode?: string;
  createdName?: string;
}

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function createJoinCode() {
  return Array.from(
    { length: 10 },
    () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)],
  ).join("");
}

function parseCapitalToCents(value: string) {
  const normalized = value.trim().replace(",", ".");
  if (!/^\d{1,10}(?:\.\d{1,2})?$/.test(normalized)) return null;
  const amount = Number(normalized);
  if (!Number.isFinite(amount) || amount <= 0) return null;
  const cents = Math.round(amount * 100);
  return Number.isSafeInteger(cents) ? cents : null;
}

export async function createClassroomAction(
  _previousState: ClassroomActionState,
  formData: FormData,
): Promise<ClassroomActionState> {
  const { supabase, user, role } = await getAuthenticatedUser();
  if (!user || role !== "teacher") {
    return { error: "Apenas professores autenticados podem criar turmas." };
  }

  const name = String(formData.get("name") ?? "").trim();
  const capitalCents = parseCapitalToCents(
    String(formData.get("initialCapital") ?? ""),
  );
  const durationYears = Number(formData.get("durationYears"));
  const seed = String(formData.get("seed") ?? "").trim();

  if (name.length < 2 || name.length > 80) {
    return { error: "O nome da turma deve ter de 2 a 80 caracteres." };
  }
  if (capitalCents === null || capitalCents < 100 || capitalCents > 1_000_000_000_000) {
    return { error: "Informe um capital entre R$ 1,00 e R$ 10 bilhões." };
  }
  if (!Number.isInteger(durationYears) || durationYears < 1 || durationYears > 30) {
    return { error: "O prazo deve ser de 1 a 30 anos." };
  }
  if (seed.length < 1 || seed.length > 80) {
    return { error: "A semente deve ter de 1 a 80 caracteres." };
  }

  const joinCode = createJoinCode();
  const { error } = await supabase.rpc("create_classroom", {
    p_name: name,
    p_initial_capital_cents: capitalCents,
    p_duration_years: durationYears,
    p_seed: seed,
    p_join_code: joinCode,
  });
  if (error) {
    return {
      error:
        "Não foi possível criar a turma. Verifique a configuração do Supabase e tente novamente.",
    };
  }

  revalidatePath("/professor");
  return { createdCode: joinCode, createdName: name };
}
