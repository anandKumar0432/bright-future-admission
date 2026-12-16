"use client";

import { useState } from "react";
import { admissionCourseOptions, siteConfig } from "@/lib/site-data";
import { createEnquiry } from "@/lib/admin-api";

type FormData = {
  name: string;
  mobile: string;
  email: string;
  aadhaar: string;
  course: string;
  city: string;
};

const initial: FormData = {
  name: "",
  mobile: "",
  email: "",
  aadhaar: "",
  course: "",
  city: "",
};

export default function AdmissionForm() {
  const [form, setForm] = useState<FormData>(initial);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError("");
  }

  function validate(): boolean {
    if (!form.name.trim()) {
      setError("Please enter your name.");
      return false;
    }
    if (!/^[6-9]\d{9}$/.test(form.mobile.trim())) {
      setError("Enter a valid 10-digit mobile number.");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError("Enter a valid email address.");
      return false;
    }
    const aadhaarDigits = form.aadhaar.replace(/\s/g, "");
    if (!/^\d{12}$/.test(aadhaarDigits)) {
      setError("Enter a valid 12-digit Aadhaar number.");
      return false;
    }
    if (!form.course) {
      setError("Please select a course.");
      return false;
    }
    if (!form.city.trim()) {
      setError("Please enter your city.");
      return false;
    }
    return true;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);

    try {
      await createEnquiry({
        fullName: form.name.trim(),
        mobileNumber: form.mobile.trim(),
        email: form.email.trim().toLowerCase(),
        aadhaarNumber: form.aadhaar.replace(/\s/g, ""),
        courseInterestedIn: form.course,
        city: form.city.trim(),
      });
      setSubmitted(true);
      setForm(initial);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? `We couldn't save your enquiry. ${submitError.message}`
          : "We couldn't save your enquiry. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-green-200 bg-green-50 p-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-2xl">
          ✓
        </div>
        <h3 className="text-lg font-bold text-green-800">Enquiry submitted!</h3>
        <p className="mt-2 text-sm text-green-700">
          Your details have been recorded. Our counsellors will contact you shortly.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-6 text-sm font-semibold text-brand-red hover:underline"
        >
          Submit another inquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full Name" htmlFor="name" required>
          <input
            id="name"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter your full name"
            className="input-field"
          />
        </Field>

        <Field label="Mobile Number" htmlFor="mobile" required>
          <input
            id="mobile"
            name="mobile"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            value={form.mobile}
            onChange={handleChange}
            placeholder="10-digit mobile number"
            className="input-field"
          />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Email" htmlFor="email" required>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
            placeholder="your.email@example.com"
            className="input-field"
          />
        </Field>

        <Field label="Aadhaar Number" htmlFor="aadhaar" required>
          <input
            id="aadhaar"
            name="aadhaar"
            type="text"
            inputMode="numeric"
            maxLength={14}
            value={form.aadhaar}
            onChange={handleChange}
            placeholder="12-digit Aadhaar number"
            className="input-field"
          />
        </Field>
      </div>

      <Field label="Course Interested In" htmlFor="course" required>
        <select
          id="course"
          name="course"
          value={form.course}
          onChange={handleChange}
          className="input-field"
        >
          <option value="">Select a course</option>
          {admissionCourseOptions.map((course) => (
            <option key={course} value={course}>
              {course}
            </option>
          ))}
        </select>
      </Field>

      <Field label="City" htmlFor="city" required>
        <input
          id="city"
          name="city"
          type="text"
          value={form.city}
          onChange={handleChange}
          placeholder="Your city or district"
          className="input-field"
        />
      </Field>

      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          disabled={submitting}
          className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-red px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-brand-red-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Submitting…" : "Submit Enquiry"}
        </button>
        <a
          href={`tel:+91${siteConfig.primaryPhone}`}
          className="flex flex-1 items-center justify-center rounded-xl border-2 border-brand-navy px-6 py-3.5 text-sm font-semibold text-brand-navy transition hover:bg-brand-navy hover:text-white"
        >
          Call Instead
        </a>
      </div>

      <p className="text-center text-xs text-muted">
        Your details will be shared with our counsellors for admission guidance.
      </p>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  required,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
        {required && <span className="text-brand-red"> *</span>}
      </label>
      {children}
    </div>
  );
}
