import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ETSCROC Terms and Conditions",
};

const sections = [
  {
    title: "Accuracy of Information",
    body: "You confirm that all information provided in this form is true, accurate, and complete to the best of your knowledge. ETSCROC is not responsible for issues arising from false or misleading information.",
  },
  {
    title: "Use of Information",
    body: "The information collected will be used solely for purposes related to ETSCROC services, programs, communications, and opportunities. Your data will not be sold or shared with third parties without your consent, except where required by law.",
  },
  {
    title: "Consent to Communication",
    body: "By submitting this form, you consent to being contacted by ETSCROC via email, phone call, WhatsApp, or other communication channels for updates, follow-ups, or relevant opportunities.",
  },
  {
    title: "Eligibility",
    body: "This form is intended to collect information from individuals interested in joining the ETSCROC Tech Cohort. Submission of this form does not automatically guarantee admission into the cohort. All responses will be reviewed, and admission will be based on ETSCROC's final evaluation criteria.",
  },
  {
    title: "Payments and Refund Policy",
    body: "All payments made to ETSCROC for any service, program, training, or consultation are final and non-refundable. Once payment has been made, no refunds, reversals, or chargebacks will be issued under any circumstances.",
  },
  {
    title: "Intellectual Property",
    body: "All content, materials, training resources, and information provided by ETSCROC remain the intellectual property of ETSCROC and may not be copied, shared, or redistributed without written permission.",
  },
  {
    title: "Limitation of Liability",
    body: "ETSCROC shall not be held liable for any direct or indirect loss, damage, or inconvenience resulting from the use of information or services associated with this form.",
  },
  {
    title: "Modification of Terms",
    body: "ETSCROC reserves the right to update or modify these terms and conditions at any time without prior notice.",
  },
  {
    title: "Acceptance of Terms",
    body: "By submitting this form, you acknowledge that you have read, understood, and agreed to these Terms and Conditions.",
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center relative overflow-hidden">
      <div className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-brand-blue/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full bg-brand-orange/10 blur-3xl" />

      <div className="relative w-full max-w-2xl bg-white border border-gray-200 rounded-2xl shadow-lg overflow-hidden">
        <div className="relative overflow-hidden border-b border-brand-orange bg-linear-to-br from-orange-50 via-white to-orange-50 p-8">
          <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-brand-orange/15 blur-2xl" />
          <span className="relative inline-flex items-center gap-1.5 rounded-full bg-brand-orange-dark px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
            Etscroc Tech and Business Agency
          </span>
          <h1 className="relative text-3xl font-extrabold text-gray-900 tracking-tight mt-3">
            ETSCROC Terms and Conditions
          </h1>
          <p className="relative text-sm text-gray-600 leading-relaxed mt-3">
            By submitting this form, you agree to the following terms and
            conditions:
          </p>
        </div>

        <div className="p-8">
          <ol className="space-y-6">
            {sections.map((section, index) => (
              <li key={section.title}>
                <h2 className="text-base font-bold text-gray-900">
                  {index + 1}. {section.title}
                </h2>
                <p className="text-sm text-gray-700 leading-relaxed mt-1.5">
                  {section.body}
                </p>
              </li>
            ))}
          </ol>

          <Link
            href="/form"
            className="mt-8 inline-block w-full text-center bg-linear-to-r from-brand-orange-dark to-brand-orange hover:opacity-90 text-white font-bold py-3 px-4 rounded-lg transition"
          >
            Back to form
          </Link>
        </div>
      </div>
    </div>
  );
}
