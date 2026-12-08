"use server";

import { redirect } from "next/navigation";
import {
  isValidUsername,
  normalizeUsername,
  roleHome,
  usernameEmail,
} from "../lib/accountManagement";
import { createSupabaseAdminClient } from "../lib/supabase/admin";
import { createSupabaseServerClient } from "../lib/supabase/server";

export interface LoginState {
  error?: string;
}

export async function signInAction(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const username = normalizeUsername(String(formData.get("username") ?? ""));
  const password = String(formData.get("password") ?? "");
  if (!isValidUsername(username) || !password || password.length > 128) {
    return { error: "Não foi possível entrar. Verifique suas credenciais." };
  }

  let email = usernameEmail(username);
  try {
    const admin = createSupabaseAdminClient();
    const { data: account, error: accountError } = await admin
      .from("usernames")
      .select("user_id")
      .eq("username", username)
      .maybeSingle();
    if (!accountError && account) {
      const { data, error } = await admin.auth.admin.getUserById(account.user_id);
      if (error || !data.user?.email) {
        return { error: "Não foi possível entrar. Verifique suas credenciais." };
      }
      email = data.user.email;
    }
  } catch {
    return { error: "Não foi possível entrar. Verifique suas credenciais." };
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

  if (
    profile.role !== "admin" &&
    profile.role !== "teacher" &&
    profile.role !== "student"
  ) {
    await supabase.auth.signOut();
    return { error: "Não foi possível entrar. Verifique suas credenciais." };
  }

  redirect(roleHome(profile.role));
}

export async function signOutAction() {
  const supabase = await createSupabaseServerClient({ writeCookies: true });
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(`Não foi possível encerrar a sessão: ${error.message}`);
  redirect("/acesso");
}
