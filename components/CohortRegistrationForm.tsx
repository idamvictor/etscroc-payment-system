"use client";

import { useState } from "react";
import { Lock } from "lucide-react";
import {
  COHORT_COURSE_PRICE,
  COHORT_NAME,
  cohortStates,
  courses,
  educationOptions,
  employmentOptions,
  experienceOptions,
  genderOptions,
  jobSupportOptions,
} from "@/lib/registration-options";

interface CohortFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  gender: string;
  country: string;
  countryOther: string;
  state: string;
  employmentStatus: string;
  employmentOther: string;
  educationLevel: string;
  educationOther: string;
  course: string;
  priorExperience: string;
  jobSupport: string;
  referralCode: string;
  termsAccepted: boolean;
}

const initialFormData: CohortFormData = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  gender: "",
  country: "",
  countryOther: "",
  state: "",
  employmentStatus: "",
  employmentOther: "",
  educationLevel: "",
  educationOther: "",
  course: "",
  priorExperience: "",
  jobSupport: "",
  referralCode: "",
  termsAccepted: false,
};

const countryOptions = ["Nigeria", "Other"];

export default function CohortRegistrationForm() {
  const [formData, setFormData] = useState<CohortFormData>(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const setField = <K extends keyof CohortFormData>(
    name: K,
    value: CohortFormData[K],
  ) => setFormData((prev) => ({ ...prev, [name]: value }));

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const radioChecks: [string, string][] = [
      [formData.gender, "Gender"],
      [formData.country, "Country"],
      [formData.employmentStatus, "Current Employment/Study Status"],
      [formData.educationLevel, "Educational Level"],
      [formData.course, "the course you would like to apply for"],
      [formData.priorExperience, "your prior tech experience"],
      [formData.jobSupport, "the job support question"],
    ];
    const missing = radioChecks.find(([value]) => !value);
    if (missing) {
      setSubmitError(`Please answer: ${missing[1]}.`);
      return;
    }
    if (!formData.termsAccepted) {
      setSubmitError("Please agree to the Terms and Conditions.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/cohort/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const body = await res.json().catch(() => null);

      if (!res.ok || !body?.authorization_url) {
        setSubmitError(
          body?.message ?? "Something went wrong. Please try again.",
        );
        setIsSubmitting(false);
        return;
      }

      // Hand off to Paystack; keep the button disabled while redirecting.
      window.location.href = body.authorization_url;
    } catch {
      setSubmitError(
        "Network error — please check your connection and try again.",
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center relative overflow-hidden">
      <div className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-brand-blue/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full bg-brand-orange/10 blur-3xl" />

      <div className="relative w-full max-w-2xl bg-white border border-gray-200 rounded-2xl shadow-lg overflow-hidden">
        {/* Header */}
        <div className="relative overflow-hidden border-b border-brand-orange bg-linear-to-br from-orange-50 via-white to-orange-50 p-8">
          <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-brand-orange/15 blur-2xl" />

          <span className="relative inline-flex items-center gap-1.5 rounded-full bg-brand-orange-dark px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
            Etscroc Tech and Business Agency
          </span>

          <h1 className="relative text-3xl font-extrabold text-gray-900 tracking-tight mt-3">
            {COHORT_NAME}
          </h1>
          <p className="relative text-sm text-gray-600 leading-relaxed mt-3">
            This is the official form for The Etscroc Virtual Tech Cohort
            August 2026 at Etscroc Tech and Business Agency.
          </p>
          <p className="relative text-sm text-gray-600 leading-relaxed mt-3">
            Learn beginner-friendly tech and digital skills, go from zero to
            job-ready, get internship/job placement support and join a
            community that supports your growth.
          </p>
          <p className="relative text-sm font-semibold text-gray-800 mt-3">
            Course fee: ₦{COHORT_COURSE_PRICE.toLocaleString()}
          </p>
        </div>

        <div className="p-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            <Field label="First Name" htmlFor="firstName" required>
              <input
                type="text"
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </Field>

            <Field label="Last Name" htmlFor="lastName" required>
              <input
                type="text"
                id="lastName"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </Field>

            <Field label="Email Address" htmlFor="email" required>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </Field>

            <Field label="Phone Number" htmlFor="phone" required>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </Field>

            <RadioGroup
              label="Gender"
              name="gender"
              options={genderOptions}
              value={formData.gender}
              onChange={(v) => setField("gender", v)}
            />

            <RadioGroup
              label="Country"
              name="country"
              options={countryOptions}
              value={formData.country}
              onChange={(v) => setField("country", v)}
              otherValue={formData.countryOther}
              onOtherChange={(v) => setField("countryOther", v)}
            />

            <Field label="State/City" htmlFor="state" required>
              <select
                id="state"
                name="state"
                value={formData.state}
                onChange={handleChange}
                required
                className={inputClass}
              >
                <option value="">Choose</option>
                {cohortStates.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </select>
            </Field>

            <RadioGroup
              label="Current Employment/Study Status"
              name="employmentStatus"
              options={employmentOptions}
              value={formData.employmentStatus}
              onChange={(v) => setField("employmentStatus", v)}
              otherValue={formData.employmentOther}
              onOtherChange={(v) => setField("employmentOther", v)}
            />

            <RadioGroup
              label="Educational Level"
              name="educationLevel"
              options={educationOptions}
              value={formData.educationLevel}
              onChange={(v) => setField("educationLevel", v)}
              otherValue={formData.educationOther}
              onOtherChange={(v) => setField("educationOther", v)}
            />

            <RadioGroup
              label="Which course would you like to apply for?"
              name="course"
              options={courses}
              value={formData.course}
              onChange={(v) => setField("course", v)}
            />

            {formData.course && (
              <div className="relative overflow-hidden rounded-2xl border-2 border-brand-orange bg-linear-to-br from-orange-50 via-white to-orange-50 p-6 shadow-md">
                <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-brand-orange/15 blur-2xl" />
                <p className="relative text-sm font-medium text-gray-600">
                  Amount to pay for {formData.course}
                </p>
                <p className="relative text-4xl font-extrabold text-brand-orange-dark tracking-tight mt-1">
                  ₦{COHORT_COURSE_PRICE.toLocaleString()}
                </p>
                <p className="relative text-xs text-gray-500 mt-3">
                  You&apos;ll pay securely with Paystack after submitting this
                  form.
                </p>
              </div>
            )}

            <RadioGroup
              label="Do you have any prior tech experience?"
              name="priorExperience"
              options={experienceOptions}
              value={formData.priorExperience}
              onChange={(v) => setField("priorExperience", v)}
            />

            <RadioGroup
              label="Would you like Etscroc Tech to support you with job platforms and opportunities after completing your course?"
              name="jobSupport"
              options={jobSupportOptions}
              value={formData.jobSupport}
              onChange={(v) => setField("jobSupport", v)}
            />

            <Field label="Referral code (optional)" htmlFor="referralCode">
              <input
                type="text"
                id="referralCode"
                name="referralCode"
                value={formData.referralCode}
                onChange={handleChange}
                className={inputClass}
              />
            </Field>

            <div>
              <p className="block text-sm font-semibold text-gray-800 mb-2">
                By submitting this form, you confirm that you have read and
                accepted Etscroc{" "}
                <a
                  href="/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-orange-dark underline hover:opacity-80"
                >
                  Terms and Conditions
                </a>
                .<RequiredMark />
              </p>
              <label
                className={`flex items-center gap-3 px-4 py-3 rounded-lg border cursor-pointer transition ${
                  formData.termsAccepted
                    ? "border-brand-orange bg-orange-50"
                    : "border-gray-200 bg-white hover:border-gray-300"
                }`}
              >
                <input
                  type="checkbox"
                  name="termsAccepted"
                  checked={formData.termsAccepted}
                  onChange={(e) => setField("termsAccepted", e.target.checked)}
                  required
                  className="h-4 w-4 accent-orange-500"
                />
                <span className="text-sm text-gray-800">
                  I agree to the Terms and Conditions
                </span>
              </label>
            </div>

            {submitError && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-700 font-medium">
                  {submitError}
                </p>
              </div>
            )}

            <div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-linear-to-r from-brand-orange-dark to-brand-orange hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition duration-300 transform hover:scale-105 disabled:hover:scale-100"
              >
                {isSubmitting ? "Redirecting to payment…" : "Proceed to Payment"}
              </button>
              <p className="flex items-center justify-center gap-1.5 text-center mt-4 text-xs text-gray-500">
                <Lock className="h-3.5 w-3.5" />
                Secured by{" "}
                <span className="font-semibold text-gray-700">Paystack</span>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

const inputClass =
  "w-full px-4 py-3 bg-white border border-gray-200 text-gray-900 placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-brand-orange focus:border-transparent outline-none transition";

function RequiredMark() {
  return <span className="text-red-600 ml-0.5">*</span>;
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
      <label
        htmlFor={htmlFor}
        className="block text-sm font-semibold text-gray-800 mb-2"
      >
        {label}
        {required && <RequiredMark />}
      </label>
      {children}
    </div>
  );
}

// Radio options as selectable cards. If the options include "Other" and
// onOtherChange is given, picking it reveals a required text box, like
// Google Forms' "Other:" choice.
function RadioGroup({
  label,
  name,
  options,
  value,
  onChange,
  otherValue,
  onOtherChange,
}: {
  label: string;
  name: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  otherValue?: string;
  onOtherChange?: (value: string) => void;
}) {
  return (
    <fieldset>
      <legend className="block text-sm font-semibold text-gray-800 mb-2">
        {label}
        <RequiredMark />
      </legend>
      <div className="space-y-2">
        {options.map((option) => {
          const selected = value === option;
          const isOther = option === "Other" && !!onOtherChange;
          return (
            <label
              key={option}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg border cursor-pointer transition ${
                selected
                  ? "border-brand-orange bg-orange-50"
                  : "border-gray-200 bg-white hover:border-gray-300"
              }`}
            >
              <input
                type="radio"
                name={name}
                value={option}
                checked={selected}
                onChange={() => onChange(option)}
                className="h-4 w-4 accent-orange-500"
              />
              <span className="text-sm text-gray-800 shrink-0">
                {isOther ? "Other:" : option}
              </span>
              {isOther && (
                <input
                  type="text"
                  aria-label={`${label} (other)`}
                  value={otherValue ?? ""}
                  onChange={(e) => onOtherChange(e.target.value)}
                  onFocus={() => onChange(option)}
                  required={selected}
                  className="flex-1 min-w-0 bg-transparent border-b border-gray-300 focus:border-brand-orange outline-none text-sm text-gray-900 py-1"
                />
              )}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
