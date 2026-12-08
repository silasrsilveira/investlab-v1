import { Suspense } from "react";
import { redirect } from "next/navigation";
import BrandLogo from "../components/BrandLogo";
import AccountManagementForm from "../components/AccountManagementForm";
import SupabaseSetupNotice from "../components/SupabaseSetupNotice";
import { getAuthenticatedUser, isSupabaseConfigured } from "../lib/supabase/server";
import { createSupabaseAdminClient } from "../lib/supabase/admin";
import { signOutAction } from "../acesso/actions";

export default async function AdminPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminDashboard />
    </Suspense>
  );
}

async function AdminDashboard() {
  if (!isSupabaseConfigured()) return <SupabaseSetupNotice />;
  const { user, role } = await getAuthenticatedUser();
  if (!user) redirect("/acesso");
  if (role !== "admin") redirect(role === "teacher" ? "/professor" : "/turma");

  const admin = createSupabaseAdminClient();
  const [
    { data: usernames, error: usernamesError },
    { data: profiles, error: profilesError },
    { data: classrooms, error: classroomsError },
  ] = await Promise.all([
    admin.from("usernames").select("user_id, username").order("username"),
    admin.from("profiles").select("id, role, display_name"),
    admin.from("classrooms").select("id, name").order("name"),
  ]);
  if (usernamesError) throw new Error(`Não foi possível carregar contas: ${usernamesError.message}`);
  if (profilesError) throw new Error(`Não foi possível carregar perfis: ${profilesError.message}`);
  if (classroomsError) throw new Error(`Não foi possível carregar turmas: ${classroomsError.message}`);

  const profileById = new Map((profiles ?? []).map((profile) => [profile.id, profile]));
  const roleLabel = (profileRole: string | undefined) => {
    if (profileRole === "admin") return "Administrador";
    if (profileRole === "teacher") return "Professor";
    if (profileRole === "student") return "Aluno";
    return "Perfil não configurado";
  };

  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-6 text-slate-100 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div className="flex items-center gap-4">
            <BrandLogo />
            <span className="hidden rounded-full border border-sky-300/20 bg-sky-300/[0.06] px-3 py-1.5 text-xs font-medium text-sky-200 sm:inline">
              Painel Administrativo
            </span>
          </div>
          <form action={signOutAction}>
            <button type="submit" className="min-h-10 rounded-lg border border-white/10 px-4 text-xs font-semibold text-slate-300 hover:bg-white/[0.04]">
              Sair
            </button>
          </form>
        </header>

        <section className="py-7">
          <p className="text-[10px] font-semibold tracking-[0.2em] text-sky-300">ADMINISTRAÇÃO</p>
          <h1 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">Usuários</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
            Cadastre professores e alunos. A criação e a alteração de perfis são processadas no servidor.
          </p>
        </section>

        <AccountManagementForm
          actor="admin"
          classrooms={(classrooms ?? []).map(({ id, name }) => ({ id, name }))}
        />

        <section className="mt-8 rounded-2xl border border-white/[0.08] bg-[#0c1929]/75 p-5 sm:p-7">
          <h2 className="text-lg font-semibold text-white">Contas cadastradas</h2>
          <ul className="mt-4 divide-y divide-white/[0.06] rounded-xl border border-white/[0.07]">
            {(usernames ?? []).map(({ user_id, username }) => {
              const profile = profileById.get(user_id);
              return (
                <li key={user_id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                  <span className="text-sm font-medium text-slate-200">
                    {profile?.display_name || username}
                    <span className="ml-2 text-xs text-slate-500">@{username}</span>
                  </span>
                  <span className="rounded-full bg-sky-300/10 px-3 py-1 text-[11px] text-sky-200">
                    {roleLabel(profile?.role)}
                  </span>
                </li>
              );
            })}
            {(!usernames || usernames.length === 0) && (
              <li className="px-4 py-5 text-sm text-slate-400">Nenhuma conta com nome de usuário cadastrada.</li>
            )}
          </ul>
        </section>
      </div>
    </main>
  );
}

function AdminLoading() {
  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-10 text-slate-100">
      <div className="mx-auto max-w-6xl">
        <BrandLogo />
        <p className="mt-8 text-sm text-slate-400" aria-busy="true">
          Validando acesso administrativo...
        </p>
      </div>
    </main>
  );
}
