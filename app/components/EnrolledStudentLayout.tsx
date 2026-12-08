import { Suspense, type ReactNode } from "react";
import RequireEnrolledStudent from "../lib/supabase/requireEnrolledStudent";

export default function EnrolledStudentLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#07111f] px-4 py-10 text-slate-100">
          <div className="mx-auto max-w-xl text-sm text-slate-400" aria-busy="true">
            Validando seu acesso à turma...
          </div>
        </main>
      }
    >
      <RequireEnrolledStudent>{children}</RequireEnrolledStudent>
    </Suspense>
  );
}
