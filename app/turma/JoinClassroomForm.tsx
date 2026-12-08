import { joinClassroomAction } from "./actions";

export default function JoinClassroomForm({
  error,
}: {
  error?: string;
}) {
  const errorMessage =
    error === "codigo"
      ? "Código inválido ou não disponível. Confira com seu professor."
      : error === "nome"
        ? "Informe um nome válido para aparecer na lista da turma."
        : error === "vinculo"
          ? "Esta conta já está vinculada a outra turma."
          : error === "sem-turma"
            ? "Para iniciar o desafio, primeiro entre em uma turma usando o código fornecido pelo professor."
            : null;

  return (
    <section className="rounded-2xl border border-white/[0.08] bg-[#0c1929]/80 p-5 sm:p-7">
      <p className="text-[10px] font-semibold tracking-[0.16em] text-emerald-300">
        INGRESSAR
      </p>
      <h2 className="mt-1 text-lg font-semibold text-white">Entrar em uma turma</h2>
      <p className="mt-2 text-sm leading-6 text-slate-400">
        Peça ao professor o código da turma e use o nome que deverá aparecer no
        acompanhamento da atividade.
      </p>
      <form action={joinClassroomAction} className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="student-display-name" className="mb-2 block text-sm font-medium text-slate-300">
            Nome do participante
          </label>
          <input
            id="student-display-name"
            name="displayName"
            type="text"
            minLength={1}
            maxLength={80}
            autoComplete="name"
            required
            className="w-full rounded-xl border border-white/10 bg-[#081321] px-4 py-3 text-sm text-white outline-none focus:border-emerald-300/50"
          />
        </div>
        <div>
          <label htmlFor="class-join-code" className="mb-2 block text-sm font-medium text-slate-300">
            Código da turma
          </label>
          <input
            id="class-join-code"
            name="joinCode"
            type="text"
            minLength={10}
            maxLength={10}
            autoCapitalize="characters"
            autoComplete="off"
            required
            className="w-full rounded-xl border border-white/10 bg-[#081321] px-4 py-3 font-mono text-sm uppercase tracking-[0.15em] text-white outline-none focus:border-emerald-300/50"
          />
        </div>
        {errorMessage && (
          <p role="alert" className="sm:col-span-2 rounded-xl border border-rose-300/20 bg-rose-300/[0.06] p-3 text-sm text-rose-200">
            {errorMessage}
          </p>
        )}
        <button
          type="submit"
          className="min-h-11 rounded-xl bg-emerald-300 px-5 text-sm font-bold text-[#07111f] transition hover:bg-emerald-200 sm:col-span-2 sm:justify-self-start"
        >
          Entrar na turma
        </button>
      </form>
    </section>
  );
}
