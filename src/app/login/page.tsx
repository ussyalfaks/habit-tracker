import Link from "next/link";
import { LoginForm } from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-10">
      <header className="mb-8 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Welcome back
        </h1>
        <p className="mt-1 text-sm text-slate-600">Log in to continue.</p>
      </header>

      <LoginForm />

      <p className="mt-6 text-center text-sm text-slate-600">
        New here?{" "}
        <Link
          href="/signup"
          className="font-medium text-brand-700 underline underline-offset-2"
        >
          Create an account
        </Link>
      </p>
    </main>
  );
}
