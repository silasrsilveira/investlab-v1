import { Suspense } from "react";
import { notFound } from "next/navigation";
import FinancialQuiz from "../../components/FinancialQuiz";

async function QuizContent({
  params,
}: {
  params: Promise<{ stage: string }>;
}) {
  const { stage } = await params;
  if (stage !== "inicial" && stage !== "final") notFound();

  return <FinancialQuiz stage={stage} />;
}

export default function QuizPage({
  params,
}: {
  params: Promise<{ stage: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-3xl px-4 py-10" aria-busy="true">
          Carregando quiz...
        </main>
      }
    >
      <QuizContent params={params} />
    </Suspense>
  );
}
