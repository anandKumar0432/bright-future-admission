"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { GraduationCap, LayoutDashboard, LogOut } from "lucide-react";
import { getAdminProfile, logoutAdmin } from "@/lib/admin-api";
import { useAdminStore } from "@/lib/admin-store";

export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === "/admin/login";
  const admin = useAdminStore((state) => state.admin);
  const setAdmin = useAdminStore((state) => state.setAdmin);
  const clearAdmin = useAdminStore((state) => state.clearAdmin);
  const [authenticatedPath, setAuthenticatedPath] = useState("");
  const [logoutError, setLogoutError] = useState("");

  useEffect(() => {
    if (isLoginPage) return;

    let active = true;
    getAdminProfile()
      .then(({ admin: profile }) => {
        if (!active) return;
        setAdmin(profile);
        setAuthenticatedPath(pathname);
      })
      .catch(() => {
        if (!active) return;
        clearAdmin();
        router.replace("/admin/login");
      });

    return () => {
      active = false;
    };
  }, [clearAdmin, isLoginPage, pathname, router, setAdmin]);

  async function handleLogout() {
    setLogoutError("");
    try {
      await logoutAdmin();
      clearAdmin();
      router.replace("/admin/login");
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : "Could not log out. Please try again.",
      );
    }
  }

  if (isLoginPage) return children;

  if (authenticatedPath !== pathname || !admin) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 px-4">
        <div className="flex items-center gap-3 rounded-2xl bg-white px-6 py-5 text-sm font-medium text-slate-600 shadow-sm">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-red border-t-transparent" />
          Checking admin session…
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/admin/enquiries" className="flex min-w-0 items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-navy text-white">
              <GraduationCap size={22} aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-bold text-brand-navy sm:text-base">
                Admission Admin
              </span>
              <span className="hidden text-xs text-slate-500 sm:block">
                Enquiry management
              </span>
            </span>
          </Link>

          <nav aria-label="Admin navigation" className="order-3 flex w-full gap-2 sm:order-none sm:w-auto">
            <Link
              href="/admin/enquiries"
              aria-current={pathname.startsWith("/admin/enquiries") ? "page" : undefined}
              className={`inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition sm:flex-none ${
                pathname.startsWith("/admin/enquiries")
                  ? "bg-brand-navy text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <LayoutDashboard size={17} aria-hidden="true" />
              Enquiries
            </Link>
          </nav>

          <div className="flex min-w-0 items-center gap-2 sm:gap-4">
            <div className="hidden min-w-0 text-right sm:block">
              <p className="max-w-40 truncate text-sm font-semibold text-slate-800">
                {admin.name}
              </p>
              <p className="max-w-40 truncate text-xs text-slate-500">{admin.email}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-brand-red"
            >
              <LogOut size={16} aria-hidden="true" />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </div>
        {logoutError && (
          <p role="alert" className="border-t border-red-100 bg-red-50 px-4 py-2 text-center text-sm text-red-700">
            {logoutError}
          </p>
        )}
      </header>
      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {children}
      </main>
    </div>
  );
}
