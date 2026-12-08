"use client";

import { useActionState, useState } from "react";
import type { AccountActor, AccountRole } from "../lib/accountManagement";
import { createAccountAction, type AccountActionState } from "../admin/actions";

const initialState: AccountActionState = {};

export default function AccountManagementForm({
  actor,
  classrooms,
}: {
  actor: Exclude<AccountActor, null | "student">;
  classrooms: { id: string; name: string }[];
}) {
  const [selectedRole, setSelectedRole] = useState<AccountRole>("student");
  const [state, action, isPending] = useActionState(
    createAccountAction,
    initialState,
  );

  return (
    <section className="mt-8 rounded-2xl border border-white/[0.08] bg-[#0c1929]/80 p-5 sm:p-7">
      <p className="text-[10px] font-semibold tracking-[0.16em] text-sky-300">
        CONTAS
      </p>
      <h2 className="mt-1 text-lg font-semibold text-white">
        Cadastrar {actor === "admin" ? "usuário" : "aluno"}
      </h2>
      <form action={action} className="mt-5 grid gap-4 sm:grid-cols-2">
        {actor === "admin" && (
          <div>
            <label htmlFor="account-role" className="mb-2 block text-sm font-medium text-slate-300">
              Perfil
            </label>
            <select
              id="account-role"
              name="role"
              defaultValue="student"
              onChange={(event) =>
                setSelectedRole(
                  event.target.value === "teacher" ? "teacher" : "student",
                )
              }
              className="w-full rounded-xl border border-white/10 bg-[#081321] px-4 py-3 text-sm text-white outline-none focus:border-sky-300/50"
            >
              <option value="student">Aluno</option>
              <option value="teacher">Professor</option>
            </select>
          </div>
        )}
        {actor === "teacher" && <input type="hidden" name="role" value="student" />}
        <div className={actor === "admin" && selectedRole !== "student" ? "hidden" : ""}>
          <label htmlFor="account-display-name" className="mb-2 block text-sm font-medium text-slate-300">
            Nome
          </label>
          <input
            id="account-display-name"
            name="displayName"
            minLength={1}
            maxLength={80}
            required
            className="w-full rounded-xl border border-white/10 bg-[#081321] px-4 py-3 text-sm text-white outline-none focus:border-sky-300/50"
          />
        </div>
        <div>
          <label htmlFor="account-username" className="mb-2 block text-sm font-medium text-slate-300">
            Nome de usuário
          </label>
          <input
            id="account-username"
            name="username"
            autoComplete="off"
            minLength={3}
            maxLength={32}
            pattern="[A-Za-z0-9][A-Za-z0-9._-]{2,31}"
            required
            className="w-full rounded-xl border border-white/10 bg-[#081321] px-4 py-3 text-sm text-white outline-none focus:border-sky-300/50"
          />
        </div>
        <div>
          <label htmlFor="account-password" className="mb-2 block text-sm font-medium text-slate-300">
            Senha inicial (mínimo 12 caracteres)
          </label>
          <input
            id="account-password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={12}
            maxLength={128}
            required
            className="w-full rounded-xl border border-white/10 bg-[#081321] px-4 py-3 text-sm text-white outline-none focus:border-sky-300/50"
          />
        </div>
        <div>
          <label htmlFor="account-classroom" className="mb-2 block text-sm font-medium text-slate-300">
            Vincular à turma {actor === "admin" ? "(opcional)" : ""}
          </label>
          <select
            id="account-classroom"
            name="classroomId"
            required={actor === "teacher"}
            disabled={actor === "admin" && selectedRole !== "student"}
            defaultValue=""
            className="w-full rounded-xl border border-white/10 bg-[#081321] px-4 py-3 text-sm text-white outline-none focus:border-sky-300/50"
          >
            <option value="">Não vincular agora</option>
            {classrooms.map((classroom) => (
              <option key={classroom.id} value={classroom.id}>
                {classroom.name}
              </option>
            ))}
          </select>
        </div>
        {state.error && (
          <p role="alert" className="sm:col-span-2 rounded-xl border border-rose-300/20 bg-rose-300/[0.06] p-3 text-sm text-rose-200">
            {state.error}
          </p>
        )}
        {state.createdUsername && (
          <p role="status" className="sm:col-span-2 rounded-xl border border-emerald-300/20 bg-emerald-300/[0.06] p-3 text-sm text-emerald-100">
            Conta “{state.createdUsername}” cadastrada.
          </p>
        )}
        <button
          type="submit"
          disabled={isPending || (actor === "teacher" && classrooms.length === 0)}
          className="min-h-11 rounded-xl bg-sky-300 px-5 text-sm font-bold text-[#07111f] transition hover:bg-sky-200 disabled:cursor-not-allowed disabled:opacity-70 sm:col-span-2 sm:justify-self-start"
        >
          {isPending ? "Cadastrando..." : "Cadastrar"}
        </button>
        {actor === "teacher" && classrooms.length === 0 && (
          <p className="text-xs text-slate-400 sm:col-span-2">
            Crie uma turma antes de cadastrar alunos.
          </p>
        )}
      </form>
    </section>
  );
}
