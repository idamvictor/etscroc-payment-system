import { NextRequest, NextResponse } from "next/server";
import axios from "axios";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { formatCohortRegistrationId } from "@/lib/cohort-registration-id";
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

const TABLE = "cohort_registrations";
const countryOptions = ["Nigeria", "Other"];

function text(body: Record<string, unknown>, field: string): string {
  const value = body[field];
  return typeof value === "string" ? value.trim().slice(0, 300) : "";
}

// Returns the chosen option, "Other: <text>" when Other was picked, or null
// when the answer isn't one of the allowed options.
function choice(
  body: Record<string, unknown>,
  field: string,
  options: string[],
  otherField?: string,
): string | null {
  const value = text(body, field);
  if (!options.includes(value)) return null;
  if (value === "Other" && otherField) {
    const other = text(body, otherField);
    return other ? `Other: ${other}` : null;
  }
  return value;
}

// Same gap-filling numbering as the law registrations (see
// app/api/register/route.ts), against the cohort table.
async function getNextRegistrationNumber(): Promise<number> {
  const { data, error } = await supabaseAdmin
    .from(TABLE)
    .select("registration_number")
    .order("registration_number", { ascending: true });

  if (error) throw error;

  const used = new Set((data ?? []).map((r) => r.registration_number));
  let candidate = 1;
  while (used.has(candidate)) candidate++;
  return candidate;
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { ok: false, message: "Invalid request." },
      { status: 400 },
    );
  }

  const firstName = text(body, "firstName");
  const lastName = text(body, "lastName");
  const email = text(body, "email");
  const phone = text(body, "phone");
  const referralCode = text(body, "referralCode") || null;
  const gender = choice(body, "gender", genderOptions);
  const country = choice(body, "country", countryOptions, "countryOther");
  const state = choice(body, "state", cohortStates);
  const employmentStatus = choice(
    body,
    "employmentStatus",
    employmentOptions,
    "employmentOther",
  );
  const educationLevel = choice(
    body,
    "educationLevel",
    educationOptions,
    "educationOther",
  );
  const course = choice(body, "course", courses);
  const priorExperience = choice(body, "priorExperience", experienceOptions);
  const jobSupport = choice(body, "jobSupport", jobSupportOptions);

  if (
    !firstName ||
    !lastName ||
    !email ||
    !phone ||
    !gender ||
    !country ||
    !state ||
    !employmentStatus ||
    !educationLevel ||
    !course ||
    !priorExperience ||
    !jobSupport
  ) {
    return NextResponse.json(
      { ok: false, message: "Please fill in all required fields." },
      { status: 400 },
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { ok: false, message: "Please enter a valid email address." },
      { status: 400 },
    );
  }

  if (body.termsAccepted !== true) {
    return NextResponse.json(
      { ok: false, message: "Please agree to the Terms and Conditions." },
      { status: 400 },
    );
  }

  const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;
  if (!PAYSTACK_SECRET_KEY) {
    console.error("PAYSTACK_SECRET_KEY is not set");
    return NextResponse.json(
      { ok: false, message: "Payment service is not configured." },
      { status: 500 },
    );
  }

  const rowId = crypto.randomUUID();
  const paymentReference = `ETSC-${rowId}`;

  let registrationNumber: number | null = null;
  let insertError: { code?: string; message: string } | null = null;

  // Retry on a number collision with a concurrent submission (see the law
  // registration route for the same pattern).
  for (let attempt = 0; attempt < 3 && registrationNumber === null; attempt++) {
    const candidate = await getNextRegistrationNumber();
    const { error } = await supabaseAdmin.from(TABLE).insert({
      id: rowId,
      registration_number: candidate,
      first_name: firstName,
      last_name: lastName,
      email,
      phone,
      gender,
      country,
      state,
      employment_status: employmentStatus,
      education_level: educationLevel,
      course,
      prior_experience: priorExperience,
      job_support: jobSupport,
      referral_code: referralCode,
      terms_accepted: true,
      amount: COHORT_COURSE_PRICE,
      payment_reference: paymentReference,
      payment_status: "pending",
    });

    if (!error) {
      registrationNumber = candidate;
      break;
    }
    insertError = error;
    if (error.code !== "23505") break;
  }

  if (registrationNumber === null) {
    console.error("Cohort registration insert failed:", insertError);
    return NextResponse.json(
      { ok: false, message: "Registration failed, please try again." },
      { status: 500 },
    );
  }

  const registrationId = formatCohortRegistrationId(registrationNumber);

  try {
    const response = await axios.post(
      "https://api.paystack.co/transaction/initialize",
      {
        email,
        // Amount is set on the server, never taken from the browser.
        amount: COHORT_COURSE_PRICE * 100,
        currency: "NGN",
        reference: paymentReference,
        callback_url: `${request.nextUrl.origin}/form/payment-complete`,
        metadata: {
          registrationId,
          cohort: COHORT_NAME,
          firstName,
          lastName,
          course,
        },
      },
      {
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      },
    );

    const authorizationUrl = response.data?.data?.authorization_url;
    if (!response.data?.status || !authorizationUrl) {
      throw new Error("Paystack did not return an authorization URL");
    }

    return NextResponse.json({
      ok: true,
      id: registrationId,
      authorization_url: authorizationUrl,
    });
  } catch (error) {
    console.error("Cohort payment initialization failed:", error);
    // Don't keep a registration the applicant can never pay for.
    await supabaseAdmin.from(TABLE).delete().eq("id", rowId);

    const message = axios.isAxiosError(error)
      ? error.response?.data?.message
      : undefined;
    return NextResponse.json(
      {
        ok: false,
        message: message || "Could not start the payment, please try again.",
      },
      { status: 502 },
    );
  }
}
