"use client";

import { useActionState } from "react";
import {
  createClassroomAction,
  type ClassroomActionState,
} from "./actions";

const initialState: ClassroomActionState = {};

export default function ClassroomForm() {
  const [state, action, isPending] = useActionState(
    createClassroomAction,
    initialState,
  );

  return (
    <section className="rounded-2xl border border-white/[0.08] bg-[#0c1929]/80 p-5 sm:p-7">
      <p className="text-[10px] font-semibold tracking-[0.16em] text-sky-300">
        CONFIGURAÇÃO
      </p>
      <h2 className="mt-1 text-lg font-semibold text-white">Criar turma</h2>
      <form action={action} className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="class-name" className="mb-2 block text-sm font-medium text-slate-300">
            Nome da turma
          </label>
          <input
            id="class-name"
            name="name"
            minLength={2}
            maxLength={80}
            required
            placeholder="Ex.: Educação Financeira · 9º ano"
            className="w-full rounded-xl border border-white/10 bg-[#081321] px-4 py-3 text-sm text-white outline-none focus:border-sky-300/50"
          />
        </div>
        <div>
          <label htmlFor="class-capital" className="mb-2 block text-sm font-medium text-slate-300">
            Capital inicial por aluno (R$)
          </label>
          <input
            id="class-capital"
            name="initialCapital"
            type="number"
            min="1"
            max="10000000000"
            step="0.01"
            required
            placeholder="Ex.: 50000"
            className="w-full rounded-xl border border-white/10 bg-[#081321] px-4 py-3 text-sm text-white outline-none focus:border-sky-300/50"
          />
        </div>
        <div>
          <label htmlFor="class-duration" className="mb-2 block text-sm font-medium text-slate-300">
            Prazo configurado (anos)
          </label>
          <input
            id="class-duration"
            name="durationYears"
            type="number"
            min="1"
            max="30"
            step="1"
            defaultValue="10"
            required
            className="w-full rounded-xl border border-white/10 bg-[#081321] px-4 py-3 text-sm text-white outline-none focus:border-sky-300/50"
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="class-seed" className="mb-2 block text-sm font-medium text-slate-300">
            Semente da simulação
          </label>
          <input
            id="class-seed"
            name="seed"
            type="text"
            minLength={1}
            maxLength={80}
            required
            placeholder="Ex.: turma-2026-a"
            className="w-full rounded-xl border border-white/10 bg-[#081321] px-4 py-3 text-sm text-white outline-none focus:border-sky-300/50"
          />
          <p className="mt-2 text-xs leading-5 text-slate-500">
            Os parâmetros ficam registrados na turma; esta etapa não altera a
            duração nem os cálculos da simulação atual.
          </p>
        </div>
        {state.error && (
          <p role="alert" className="sm:col-span-2 rounded-xl border border-rose-300/20 bg-rose-300/[0.06] p-3 text-sm text-rose-200">
            {state.error}
          </p>
        )}
        {state.createdCode && (
          <div className="sm:col-span-2 rounded-xl border border-emerald-300/20 bg-emerald-300/[0.06] p-4">
            <p className="text-sm font-semibold text-emerald-100">
              Turma “{state.createdName}” criada.
            </p>
            <p className="mt-2 text-xs text-slate-300">
              Compartilhe este código com seus alunos:
            </p>
            <p className="mt-2 select-all font-mono text-2xl font-bold tracking-[0.18em] text-emerald-200">
              {state.createdCode}
            </p>
            <p className="mt-2 text-[11px] leading-5 text-slate-400">
              O código não fica visível novamente após sair desta tela. Guarde-o
              em local apropriado.
            </p>
          </div>
        )}
        <button
          type="submit"
          disabled={isPending}
          className="min-h-11 rounded-xl bg-sky-300 px-5 text-sm font-bold text-[#07111f] transition hover:bg-sky-200 disabled:cursor-wait disabled:opacity-70 sm:col-span-2 sm:justify-self-start"
        >
          {isPending ? "Criando turma..." : "Criar turma e gerar código"}
        </button>
      </form>
    </section>
  );
}
