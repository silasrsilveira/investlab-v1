"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "../lib/supabase/server";

export interface LoginState {
  error?: string;
}

export async function signInAction(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password || email.length > 254 || password.length > 128) {
    return { error: "Informe um e-mail e uma senha válidos." };
  }

  const supabase = await createSupabaseServerClient({ writeCookies: true });
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (signInError) {
    return { error: "Não foi possível entrar. Verifique suas credenciais." };
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) {
    await supabase.auth.signOut();
    return { error: "Não foi possível validar sua sessão. Tente novamente." };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  if (profileError || !profile) {
    await supabase.auth.signOut();
    return {
      error:
        "Seu perfil ainda não está configurado. Peça ao responsável pela turma para verificar sua conta.",
    };
  }

  redirect(profile.role === "teacher" ? "/professor" : "/turma");
}

export async function signOutAction() {
  const supabase = await createSupabaseServerClient({ writeCookies: true });
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(`Não foi possível encerrar a sessão: ${error.message}`);
  redirect("/acesso");
}
