"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, Clock, Loader2, X } from "lucide-react";
import { COHORT_NAME } from "@/lib/registration-options";

type VerifyState =
  | { kind: "loading" }
  | { kind: "paid"; registrationId: string; course: string }
  | { kind: "pending"; registrationId?: string }
  | { kind: "error"; message: string };

export default function PaymentComplete() {
  const searchParams = useSearchParams();
  // Paystack appends both ?reference= and ?trxref= to the callback URL.
  const reference = searchParams.get("reference") ?? searchParams.get("trxref");
  const [state, setState] = useState<VerifyState>(
    reference
      ? { kind: "loading" }
      : { kind: "error", message: "No payment reference was found." },
  );

  useEffect(() => {
    if (!reference) return;
    let cancelled = false;

    (async () => {
      try {
        const res = await fetch(
          `/api/cohort/verify?reference=${encodeURIComponent(reference)}`,
        );
        const body = await res.json().catch(() => null);
        if (cancelled) return;

        if (body?.status === "paid") {
          setState({
            kind: "paid",
            registrationId: body.registrationId,
            course: body.course,
          });
        } else if (body?.status === "pending") {
          setState({ kind: "pending", registrationId: body.registrationId });
        } else {
          setState({
            kind: "error",
            message:
              body?.message ??
              (body?.status === "failed"
                ? "Your payment was not successful."
                : "We couldn't confirm your payment."),
          });
        }
      } catch {
        if (!cancelled) {
          setState({
            kind: "error",
            message: "Network error — please refresh this page to try again.",
          });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [reference]);

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center relative overflow-hidden">
      <div className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-brand-blue/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full bg-brand-orange/10 blur-3xl" />

      <div className="relative w-full max-w-md bg-white border border-gray-200 rounded-2xl shadow-lg overflow-hidden text-center p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-orange-dark px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
          {COHORT_NAME}
        </span>

        {state.kind === "loading" && (
          <>
            <Loader2 className="mx-auto mt-8 h-10 w-10 animate-spin text-brand-orange" />
            <h1 className="text-xl font-bold text-gray-900 mt-4">
              Confirming your payment…
            </h1>
            <p className="text-sm text-gray-600 mt-2">
              Please don&apos;t close this page.
            </p>
          </>
        )}

        {state.kind === "paid" && (
          <>
            <div className="mx-auto mt-8 flex h-14 w-14 items-center justify-center rounded-full bg-orange-100">
              <Check className="h-7 w-7 text-brand-orange-dark" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 mt-4">
              Payment successful
            </h1>
            <p className="text-sm text-gray-600 mt-2">
              Thank you! Your registration for {state.course} has been
              received. A confirmation has been sent to your email.
            </p>
            <div className="rounded-lg bg-orange-50 border border-orange-200 p-4 mt-6">
              <p className="text-xs text-gray-600">Your Registration ID is</p>
              <p className="text-lg font-mono font-bold text-brand-orange-dark mt-1">
                {state.registrationId}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Please save this ID for your records.
              </p>
            </div>
          </>
        )}

        {state.kind === "pending" && (
          <>
            <div className="mx-auto mt-8 flex h-14 w-14 items-center justify-center rounded-full bg-amber-100">
              <Clock className="h-7 w-7 text-amber-600" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 mt-4">
              Payment not completed yet
            </h1>
            <p className="text-sm text-gray-600 mt-2">
              We haven&apos;t received confirmation of your payment. If you
              were charged, refresh this page in a minute. Otherwise, please
              fill in the form again to retry.
            </p>
            {state.registrationId && (
              <p className="text-xs text-gray-500 mt-3">
                Reference: {state.registrationId}
              </p>
            )}
          </>
        )}

        {state.kind === "error" && (
          <>
            <div className="mx-auto mt-8 flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
              <X className="h-7 w-7 text-red-600" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 mt-4">
              We couldn&apos;t confirm your payment
            </h1>
            <p className="text-sm text-gray-600 mt-2">{state.message}</p>
          </>
        )}

        {state.kind !== "loading" && state.kind !== "paid" && (
          <Link
            href="/form"
            className="mt-6 inline-block w-full bg-linear-to-r from-brand-orange-dark to-brand-orange hover:opacity-90 text-white font-bold py-2.5 px-4 rounded-lg transition"
          >
            Back to form
          </Link>
        )}
      </div>
    </div>
  );
}
