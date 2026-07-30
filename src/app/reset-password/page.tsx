import { Suspense } from "react";

import { ResetForm } from "./_components/reset-form";

/** Redefinição de senha (via link do e-mail). Público (sem sessão). */
export default function ResetPasswordPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-deep px-6">
      <Suspense fallback={null}>
        <ResetForm />
      </Suspense>
    </main>
  );
}
