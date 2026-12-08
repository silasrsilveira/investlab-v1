"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useChallengeDraft } from "../lib/challenge-draft";
import { isJourneyRegionUnlocked } from "../lib/missionCampaign";
import RpgProgressFooter from "./RpgProgressFooter";

export default function SequentialRegionGate({
  regionId,
  children,
}: {
  regionId: string;
  children: ReactNode;
}) {
  const { draft } = useChallengeDraft();
  const unlocked = isJourneyRegionUnlocked(regionId, draft);

  return (
    <>
      {unlocked ? (
        children
      ) : (
        <main className="min-h-screen bg-[#07111f] px-4 py-10 text-slate-100">
          <section className="mx-auto max-w-xl rounded-3xl border border-amber-300/20 bg-[#0c1929] p-6 text-center sm:p-9">
            <p className="text-4xl" aria-hidden="true">🔒</p>
            <h1 className="mt-4 text-xl font-semibold text-white">
              Região ainda bloqueada
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Conclua os desafios das regiões anteriores para seguir a jornada em
              sequência.
            </p>
            <Link
              href="/turma"
              className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-amber-300 px-5 text-sm font-semibold text-[#07111f]"
            >
              Voltar ao mapa
            </Link>
          </section>
        </main>
      )}
      <RpgProgressFooter />
    </>
  );
}
