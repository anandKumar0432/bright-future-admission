"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Eye,
  MapPin,
  Search,
  Trash2,
  UsersRound,
} from "lucide-react";
import {
  deleteEnquiry,
  getEnquiries,
  type AdmissionEnquiry,
  type EnquiryListResponse,
} from "@/lib/admin-api";

const PAGE_SIZE = 10;

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<AdmissionEnquiry[]>([]);
  const [pagination, setPagination] = useState<EnquiryListResponse["pagination"] | null>(null);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const debounce = window.setTimeout(() => {
      setPage(1);
      setSearch(query.trim());
    }, 250);
    return () => window.clearTimeout(debounce);
  }, [query]);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError("");
      getEnquiries(page, PAGE_SIZE, search)
        .then((result) => {
          if (!active) return;
          setEnquiries(result.data);
          setPagination(result.pagination);
          if (result.data.length === 0 && page > 1) setPage(page - 1);
        })
        .catch((loadError) => {
          if (!active) return;
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load enquiries. Please try again.",
          );
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 0);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [page, refresh, search]);

  async function handleDelete(enquiry: AdmissionEnquiry) {
    if (!window.confirm(`Delete the enquiry from ${enquiry.fullName}? This cannot be undone.`)) {
      return;
    }
    setDeletingId(enquiry._id);
    setError("");
    try {
      await deleteEnquiry(enquiry._id);
      setRefresh((value) => value + 1);
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Could not delete the enquiry.",
      );
    } finally {
      setDeletingId("");
    }
  }

  const totalPages = Math.max(1, pagination?.totalPages ?? 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="section-label">Administration</p>
          <h1 className="text-2xl font-bold text-brand-navy sm:text-3xl">Admission enquiries</h1>
          <p className="mt-2 text-sm text-slate-500">
            Review submissions and follow up with prospective students.
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-brand-navy">
            <UsersRound size={20} aria-hidden="true" />
          </span>
          <span>
            <span className="block text-xs font-medium text-slate-500">Total enquiries</span>
            <span className="block text-lg font-bold text-brand-navy">
              {pagination?.totalItems ?? "—"}
            </span>
          </span>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <h2 className="font-semibold text-slate-800">All submissions</h2>
            <p className="mt-1 text-xs text-slate-500">
              {pagination
                ? `Showing ${pagination.returnedItems} of ${pagination.totalItems}`
                : "Loading enquiries"}
            </p>
          </div>
          <label className="relative block w-full sm:max-w-xs">
            <Search
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, phone, course…"
              aria-label="Search enquiries"
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-brand-navy focus:ring-2 focus:ring-brand-navy/10"
            />
          </label>
        </div>

        {error && (
          <div role="alert" className="m-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid min-h-56 place-items-center">
            <div className="flex items-center gap-3 text-sm text-slate-500">
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-red border-t-transparent" />
              Loading enquiries…
            </div>
          </div>
        ) : enquiries.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-slate-400">
              <UsersRound size={25} aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-semibold text-slate-800">
              {search ? "No matching enquiries" : "No enquiries yet"}
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              {search ? "Try a different search term." : "New admission submissions will appear here."}
            </p>
          </div>
        ) : (
          <>
            <div className="divide-y divide-slate-100 md:hidden">
              {enquiries.map((enquiry) => (
                <article key={enquiry._id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/admin/enquiries/${enquiry._id}`}
                        className="block truncate font-semibold text-brand-navy hover:text-brand-red"
                      >
                        {enquiry.fullName}
                      </Link>
                      <a
                        href={`tel:${enquiry.mobileNumber}`}
                        className="mt-1 inline-block text-sm text-slate-500 hover:text-brand-navy"
                      >
                        {enquiry.mobileNumber}
                      </a>
                    </div>
                    <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-brand-navy">
                      {formatDate(enquiry.createdAt)}
                    </span>
                  </div>
                  <p className="flex items-start gap-2 text-sm text-slate-600">
                    <BookOpen size={16} className="mt-0.5 shrink-0 text-slate-400" aria-hidden="true" />
                    <span>{enquiry.courseInterestedIn}</span>
                  </p>
                  <p className="flex items-center gap-2 text-sm text-slate-500">
                    <MapPin size={16} className="shrink-0" aria-hidden="true" />
                    {enquiry.city}
                  </p>
                  <div className="flex gap-2 pt-1">
                    <Link
                      href={`/admin/enquiries/${enquiry._id}`}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Eye size={16} aria-hidden="true" /> View
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(enquiry)}
                      disabled={deletingId === enquiry._id}
                      aria-label={`Delete enquiry from ${enquiry.fullName}`}
                      className="inline-flex items-center justify-center rounded-lg border border-red-100 px-3 py-2 text-brand-red hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-semibold">Applicant</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Course</th>
                    <th scope="col" className="px-5 py-3 font-semibold">City</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Received</th>
                    <th scope="col" className="px-5 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {enquiries.map((enquiry) => (
                    <tr key={enquiry._id} className="transition hover:bg-slate-50/80">
                      <td className="px-5 py-4">
                        <Link
                          href={`/admin/enquiries/${enquiry._id}`}
                          className="font-semibold text-brand-navy hover:text-brand-red"
                        >
                          {enquiry.fullName}
                        </Link>
                        <a
                          href={`tel:${enquiry.mobileNumber}`}
                          className="mt-1 block text-xs text-slate-500 hover:text-brand-navy"
                        >
                          {enquiry.mobileNumber}
                        </a>
                      </td>
                      <td className="max-w-xs px-5 py-4 text-slate-600">{enquiry.courseInterestedIn}</td>
                      <td className="px-5 py-4 text-slate-600">{enquiry.city}</td>
                      <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                        {formatDate(enquiry.createdAt)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/admin/enquiries/${enquiry._id}`}
                            aria-label={`View enquiry from ${enquiry.fullName}`}
                            className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                          >
                            <Eye size={16} aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(enquiry)}
                            disabled={deletingId === enquiry._id}
                            aria-label={`Delete enquiry from ${enquiry.fullName}`}
                            className="grid h-9 w-9 place-items-center rounded-lg border border-red-100 text-brand-red hover:bg-red-50 disabled:opacity-50"
                          >
                            <Trash2 size={16} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 sm:px-5">
          <p className="text-xs text-slate-500 sm:text-sm">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPage((value) => Math.max(1, value - 1))}
              disabled={page <= 1 || loading}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={16} aria-hidden="true" />
              <span className="hidden sm:inline">Previous</span>
            </button>
            <button
              type="button"
              onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
              disabled={!pagination?.hasNextPage || loading}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
