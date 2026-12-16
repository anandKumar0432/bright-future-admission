"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, GraduationCap, LockKeyhole } from "lucide-react";
import { loginAdmin } from "@/lib/admin-api";
import { useAdminStore } from "@/lib/admin-store";

export default function AdminLoginPage() {
  const router = useRouter();
  const admin = useAdminStore((state) => state.admin);
  const setAdmin = useAdminStore((state) => state.setAdmin);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (admin) router.replace("/admin/enquiries");
  }, [admin, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await loginAdmin(email.trim(), password);
      setAdmin(result.admin);
      router.replace("/admin/enquiries");
    } catch (loginError) {
      setError(
        loginError instanceof Error
          ? loginError.message
          : "Unable to sign in. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-gradient-to-br from-slate-100 via-white to-blue-50 px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-slate-100 bg-white p-6 shadow-xl shadow-slate-200/60 sm:p-9">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-brand-navy"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to website
        </Link>

        <div className="mb-7 flex items-center gap-4">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-brand-navy text-white shadow-lg shadow-brand-navy/20">
            <GraduationCap size={29} aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-red">
              Admin portal
            </p>
            <h1 className="mt-1 text-xl font-bold text-brand-navy sm:text-2xl">
              Welcome back
            </h1>
          </div>
        </div>

        <p className="mb-7 text-sm leading-6 text-slate-500">
          Sign in to view and manage admission enquiries.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700">Email address</span>
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="input-field"
              placeholder="admin@example.com"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700">Password</span>
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="input-field"
              placeholder="Enter your password"
            />
          </label>

          {error && (
            <p role="alert" className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-red px-5 py-3.5 text-sm font-bold text-white transition hover:bg-brand-red-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LockKeyhole size={17} aria-hidden="true" />
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs leading-5 text-slate-400">
          This area is restricted to authorized staff.
        </p>
      </section>
    </main>
  );
}
