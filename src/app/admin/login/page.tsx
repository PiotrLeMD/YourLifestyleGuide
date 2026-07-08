import { Suspense } from "react";
import AdminLoginPage from "./page.client";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-ll-gray">
          <p className="text-sm text-ll-muted">Ładowanie...</p>
        </div>
      }
    >
      <AdminLoginPage />
    </Suspense>
  );
}
