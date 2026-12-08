"use client";

import { useActionState } from "react";
import { signInAction, type LoginState } from "./actions";

const initialState: LoginState = {};

export default function LoginForm() {
  const [state, action, isPending] = useActionState(signInAction, initialState);

  return (
    <form action={action} className="mt-6 space-y-4">
      <div>
        <label htmlFor="login-username" className="mb-2 block text-sm font-medium text-slate-300">
          Nome de usuário
        </label>
        <input
          id="login-username"
          name="username"
          type="text"
          autoComplete="username"
          minLength={3}
          maxLength={32}
          pattern="[A-Za-z0-9][A-Za-z0-9._-]{2,31}"
          required
          className="w-full rounded-xl border border-white/10 bg-[#081321] px-4 py-3 text-sm text-white outline-none focus:border-sky-300/50"
        />
      </div>
      <div>
        <label htmlFor="login-password" className="mb-2 block text-sm font-medium text-slate-300">
          Senha
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          maxLength={128}
          required
          className="w-full rounded-xl border border-white/10 bg-[#081321] px-4 py-3 text-sm text-white outline-none focus:border-sky-300/50"
        />
      </div>
      {state.error && (
        <p role="alert" className="rounded-xl border border-rose-300/20 bg-rose-300/[0.06] p-3 text-sm text-rose-200">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={isPending}
        className="min-h-12 w-full rounded-xl bg-sky-300 px-5 text-sm font-bold text-[#07111f] transition hover:bg-sky-200 disabled:cursor-wait disabled:opacity-70"
      >
        {isPending ? "Validando..." : "Entrar com Supabase Auth"}
      </button>
    </form>
  );
}
