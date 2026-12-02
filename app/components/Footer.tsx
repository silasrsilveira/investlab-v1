import type { ReactNode } from "react";

export default function Footer({
  variant = "compact",
  note,
  className = "",
}: {
  variant?: "home" | "compact";
  note?: ReactNode;
  className?: string;
}) {
  const content = (
    <>
      <span>InvestLab · Aprender hoje para decidir melhor amanhã.</span>
      <span>Conteúdo educacional. Não constitui recomendação de investimento.</span>
      <span>Criado por Silas Ribeiro da Silveira · © 2026</span>
      {note && <span>{note}</span>}
    </>
  );

  if (variant === "home") {
    return (
      <footer className="flex flex-col items-center justify-between gap-2 py-6 text-center text-[10px] text-slate-500 sm:flex-row sm:flex-wrap sm:text-left sm:text-[11px]">
        {content}
      </footer>
    );
  }

  return (
    <footer className={`flex flex-col items-center gap-1 border-t border-white/[0.08] py-5 text-center text-[10px] leading-5 text-slate-500 sm:text-[11px] ${className}`}>
      {content}
    </footer>
  );
}
