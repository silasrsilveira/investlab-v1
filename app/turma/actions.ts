"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "../lib/supabase/server";

export async function joinClassroomAction(formData: FormData) {
  const { supabase, user, role } = await getAuthenticatedUser();
  if (!user || role !== "student") redirect("/acesso");

  const code = String(formData.get("joinCode") ?? "")
    .trim()
    .toUpperCase();
  const displayName = String(formData.get("displayName") ?? "").trim();
  if (!/^[A-HJ-NP-Z2-9]{10}$/.test(code)) {
    redirect("/turma?erro=codigo");
  }
  if (displayName.length < 1 || displayName.length > 80) {
    redirect("/turma?erro=nome");
  }

  const { error } = await supabase.rpc("join_classroom", {
    p_join_code: code,
    p_display_name: displayName,
  });
  if (error) {
    redirect(
      error.message.includes("outra turma")
        ? "/turma?erro=vinculo"
        : "/turma?erro=codigo",
    );
  }

  revalidatePath("/turma");
  redirect("/turma");
}
