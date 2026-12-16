"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  Mail,
  MapPin,
  Phone,
  Trash2,
  UserRound,
} from "lucide-react";
import {
  deleteEnquiry,
  getEnquiry,
  type AdmissionEnquiry,
} from "@/lib/admin-api";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function EnquiryDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [enquiry, setEnquiry] = useState<AdmissionEnquiry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError("");
      getEnquiry(params.id)
        .then((result) => {
          if (active) setEnquiry(result.data);
        })
        .catch((loadError) => {
          if (active) {
            setError(
              loadError instanceof Error
                ? loadError.message
                : "Could not load this enquiry.",
            );
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [params.id]);

  async function handleDelete() {
    if (!enquiry || !window.confirm(`Delete the enquiry from ${enquiry.fullName}? This cannot be undone.`)) {
      return;
    }
    setDeleting(true);
    setError("");
    try {
      await deleteEnquiry(enquiry._id);
      router.replace("/admin/enquiries");
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Could not delete this enquiry.",
      );
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="grid min-h-64 place-items-center">
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-red border-t-transparent" />
          Loading enquiry…
        </div>
      </div>
    );
  }

  if (error && !enquiry) {
    return (
      <section className="rounded-2xl border border-red-100 bg-white p-6 text-center shadow-sm sm:p-10">
        <p role="alert" className="text-sm text-red-700">{error}</p>
        <Link href="/admin/enquiries" className="mt-5 inline-flex rounded-lg bg-brand-navy px-4 py-2 text-sm font-semibold text-white">
          Back to enquiries
        </Link>
      </section>
    );
  }

  if (!enquiry) return null;

  const details = [
    { label: "Full name", value: enquiry.fullName, icon: UserRound },
    { label: "Mobile number", value: enquiry.mobileNumber, icon: Phone, href: `tel:${enquiry.mobileNumber}` },
    { label: "Email address", value: enquiry.email, icon: Mail, href: `mailto:${enquiry.email}` },
    { label: "Course interested in", value: enquiry.courseInterestedIn, icon: BookOpen },
    { label: "City", value: enquiry.city, icon: MapPin },
    { label: "Aadhaar number", value: enquiry.aadhaarNumber, icon: UserRound },
    { label: "Submitted", value: formatDate(enquiry.createdAt), icon: CalendarDays },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/admin/enquiries"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-brand-navy"
      >
        <ArrowLeft size={17} aria-hidden="true" />
        Back to enquiries
      </Link>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 bg-brand-navy px-5 py-6 text-white sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-200">
              Enquiry details
            </p>
            <h1 className="mt-2 break-words text-2xl font-bold sm:text-3xl">{enquiry.fullName}</h1>
          </div>
          <a
            href={`https://wa.me/91${enquiry.mobileNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
          >
            Contact on WhatsApp
          </a>
        </div>

        <dl className="grid gap-px bg-slate-100 sm:grid-cols-2">
          {details.map(({ label, value, icon: Icon, href }) => (
            <div key={label} className="min-w-0 bg-white p-5 sm:p-6">
              <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                <Icon size={15} aria-hidden="true" />
                {label}
              </dt>
              <dd className="mt-2 break-words text-sm font-semibold text-slate-800 sm:text-base">
                {href ? (
                  <a href={href} className="hover:text-brand-red">{value}</a>
                ) : (
                  value
                )}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {error && (
        <p role="alert" className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-brand-red transition hover:bg-red-50 disabled:opacity-50"
        >
          <Trash2 size={16} aria-hidden="true" />
          {deleting ? "Deleting…" : "Delete enquiry"}
        </button>
      </div>
    </div>
  );
}
