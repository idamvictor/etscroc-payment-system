import { NextRequest, NextResponse, after } from "next/server";
import axios from "axios";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { formatCohortRegistrationId } from "@/lib/cohort-registration-id";
import {
  sendAdminNewCohortRegistrationEmail,
  sendCohortPaymentConfirmationEmail,
} from "@/lib/email";

const TABLE = "cohort_registrations";

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function GET(request: NextRequest) {
  const reference = request.nextUrl.searchParams.get("reference")?.trim();
  if (!reference) {
    return NextResponse.json(
      { ok: false, message: "Payment reference is missing." },
      { status: 400 },
    );
  }

  const { data: row, error: fetchError } = await supabaseAdmin
    .from(TABLE)
    .select("*")
    .eq("payment_reference", reference)
    .maybeSingle();

  if (fetchError || !row) {
    if (fetchError) console.error("Cohort verify lookup failed:", fetchError);
    return NextResponse.json(
      { ok: false, message: "We couldn't find this registration." },
      { status: 404 },
    );
  }

  const registrationId = formatCohortRegistrationId(row.registration_number);
  const result = (status: string) =>
    NextResponse.json({
      ok: status === "paid",
      status,
      registrationId,
      course: row.course,
    });

  if (row.payment_status === "paid") return result("paid");

  const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;
  if (!PAYSTACK_SECRET_KEY) {
    console.error("PAYSTACK_SECRET_KEY is not set");
    return NextResponse.json(
      { ok: false, message: "Payment service is not configured." },
      { status: 500 },
    );
  }

  let tx: { status?: string; amount?: number; currency?: string } | undefined;
  try {
    const response = await axios.get(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      { headers: { Authorization: `Bearer ${PAYSTACK_SECRET_KEY}` } },
    );
    tx = response.data?.data;
  } catch (error) {
    console.error("Paystack verify failed:", error);
    return NextResponse.json(
      { ok: false, message: "Could not check the payment, please try again." },
      { status: 502 },
    );
  }

  const paid =
    tx?.status === "success" &&
    tx.amount === row.amount * 100 &&
    tx.currency === "NGN";

  if (!paid) {
    // "abandoned"/"ongoing" etc. leave the row pending so a later check can
    // still succeed; only an explicit failure is recorded.
    if (tx?.status === "failed") {
      await supabaseAdmin
        .from(TABLE)
        .update({ payment_status: "failed" })
        .eq("id", row.id)
        .eq("payment_status", "pending");
      return result("failed");
    }
    return result("pending");
  }

  // Conditional update: only the request that actually moves the row out of
  // pending/failed gets a row back, so emails are sent once even if the page
  // is refreshed or verified twice at the same time.
  const { data: updated, error: updateError } = await supabaseAdmin
    .from(TABLE)
    .update({ payment_status: "paid", paid_at: new Date().toISOString() })
    .eq("id", row.id)
    .neq("payment_status", "paid")
    .select("id");

  if (updateError) {
    console.error("Failed to mark cohort registration paid:", updateError);
    return NextResponse.json(
      { ok: false, message: "Could not save the payment, please contact us." },
      { status: 500 },
    );
  }

  if (updated && updated.length > 0) {
    const emailData = {
      registrationId,
      firstName: row.first_name,
      lastName: row.last_name,
      email: row.email,
      phone: row.phone,
      gender: row.gender,
      country: row.country,
      state: row.state,
      employmentStatus: row.employment_status,
      educationLevel: row.education_level,
      course: row.course,
      priorExperience: row.prior_experience,
      jobSupport: row.job_support,
      referralCode: row.referral_code,
      amount: row.amount,
      paymentReference: reference,
    };
    after(async () => {
      try {
        await sendCohortPaymentConfirmationEmail(emailData);
        await delay(4000);
        await sendAdminNewCohortRegistrationEmail(emailData);
      } catch (err) {
        console.error("Cohort email dispatch failed:", err);
      }
    });
  }

  return result("paid");
}
