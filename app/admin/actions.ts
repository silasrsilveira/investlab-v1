"use server";

import { revalidatePath } from "next/cache";
import {
  canCreateAccount,
  isValidUsername,
  normalizeUsername,
} from "../lib/accountManagement";
import { createSupabaseAdminClient } from "../lib/supabase/admin";
import { getAuthenticatedUser } from "../lib/supabase/server";

export interface AccountActionState {
  error?: string;
  createdUsername?: string;
}

export async function createAccountAction(
  _previousState: AccountActionState,
  formData: FormData,
): Promise<AccountActionState> {
  const { supabase, user, role } = await getAuthenticatedUser();
  if (!user || (role !== "admin" && role !== "teacher")) {
    return { error: "Você não tem permissão para cadastrar usuários." };
  }

  const username = normalizeUsername(String(formData.get("username") ?? ""));
  const password = String(formData.get("password") ?? "");
  const displayName = String(formData.get("displayName") ?? "").trim();
  const requestedRole = String(formData.get("role") ?? "");
  const classroomId = String(formData.get("classroomId") ?? "").trim();
  const accountRole =
    requestedRole === "teacher" || requestedRole === "student"
      ? requestedRole
      : null;

  if (
    !isValidUsername(username) ||
    password.length < 12 ||
    password.length > 128 ||
    displayName.length < 1 ||
    displayName.length > 80 ||
    !accountRole ||
    !canCreateAccount(role, accountRole, classroomId) ||
    (classroomId && accountRole !== "student")
  ) {
    return { error: "Revise os dados informados e tente novamente." };
  }

  if (role === "teacher" && !classroomId) {
    return { error: "Selecione uma de suas turmas para vincular o aluno." };
  }

  let admin;
  try {
    admin = createSupabaseAdminClient();
  } catch {
    return {
      error: "O cadastro não está configurado. Contate o responsável pelo sistema.",
    };
  }

  if (classroomId) {
    const { data: classroom, error } =
      role === "teacher"
        ? await supabase
            .from("classrooms")
            .select("id")
            .eq("id", classroomId)
            .maybeSingle()
        : await admin
            .from("classrooms")
            .select("id")
            .eq("id", classroomId)
            .maybeSingle();
    if (error || !classroom) {
      return { error: "A turma selecionada não está disponível para sua conta." };
    }
  }

  const { data: created, error: createError } =
    await admin.auth.admin.createUser({
      email: `${username}@users.investlab.invalid`,
      password,
      email_confirm: true,
      user_metadata: { username, display_name: displayName },
    });
  if (createError || !created.user) {
    return {
      error: "Não foi possível cadastrar. Verifique os dados ou se o usuário já existe.",
    };
  }

  const { error: profileError } = await admin.from("profiles").upsert(
    {
      id: created.user.id,
      role: accountRole,
      display_name: displayName,
    },
    { onConflict: "id" },
  );
  if (profileError) {
    const { error: cleanupError } = await admin.auth.admin.deleteUser(
      created.user.id,
    );
    if (cleanupError) {
      return {
        error: "O cadastro falhou e a conta parcial não foi removida. Contate o administrador.",
      };
    }
    return { error: "Não foi possível salvar o perfil do usuário." };
  }

  const { error: usernameError } = await admin.from("usernames").insert({
    user_id: created.user.id,
    username,
  });
  if (usernameError) {
    const { error: cleanupError } = await admin.auth.admin.deleteUser(
      created.user.id,
    );
    if (cleanupError) {
      return {
        error: "O cadastro falhou e a conta parcial não foi removida. Contate o administrador.",
      };
    }
    return {
      error: "Não foi possível salvar o nome de usuário. Verifique se já existe.",
    };
  }

  if (classroomId) {
    const { error: participantError } = await admin
      .from("classroom_participants")
      .insert({
        classroom_id: classroomId,
        student_id: created.user.id,
        display_name: displayName,
      });
    if (participantError) {
      const { error: cleanupError } = await admin.auth.admin.deleteUser(
        created.user.id,
      );
      if (cleanupError) {
        return {
          error: "O vínculo falhou e a conta parcial não foi removida. Contate o administrador.",
        };
      }
      return { error: "Não foi possível vincular o aluno à turma." };
    }
  }

  revalidatePath("/admin");
  revalidatePath("/professor");
  return { createdUsername: username };
}
