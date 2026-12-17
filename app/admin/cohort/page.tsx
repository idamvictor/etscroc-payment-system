import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { formatCohortRegistrationId } from "@/lib/cohort-registration-id";
import { COHORT_NAME } from "@/lib/registration-options";
import AdminSectionNav from "../AdminSectionNav";
import LogoutButton from "../LogoutButton";
import RefreshButton from "../RefreshButton";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const dynamic = "force-dynamic";

const STATUS_TABS = ["all", "paid", "pending", "failed"] as const;
type StatusTab = (typeof STATUS_TABS)[number];

const STATUS_BADGE = {
  paid: { variant: "success", label: "Paid" },
  pending: { variant: "warning", label: "Awaiting payment" },
  failed: { variant: "destructive", label: "Failed" },
} as const;

function isStatusTab(value: string | undefined): value is StatusTab {
  return !!value && (STATUS_TABS as readonly string[]).includes(value);
}

const COLUMNS = [
  "Registration ID",
  "Submitted",
  "Name",
  "Email",
  "Phone",
  "Gender",
  "Country",
  "State/City",
  "Employment/Study",
  "Education",
  "Course",
  "Prior Experience",
  "Job Support",
  "Referral Code",
  "Amount",
  "Payment Reference",
  "Status",
];

export default async function CohortAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const activeTab: StatusTab = isStatusTab(status) ? status : "all";

  const { data: registrations, error } = await supabaseAdmin
    .from("cohort_registrations")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div className="min-h-screen bg-background p-8">
        <AdminSectionNav active="cohort" />
        <p className="text-destructive">
          Failed to load cohort registrations: {error.message}
        </p>
      </div>
    );
  }

  const allRows = registrations ?? [];
  const counts = {
    all: allRows.length,
    paid: allRows.filter((r) => r.payment_status === "paid").length,
    pending: allRows.filter((r) => r.payment_status === "pending").length,
    failed: allRows.filter((r) => r.payment_status === "failed").length,
  };
  const rows =
    activeTab === "all"
      ? allRows
      : allRows.filter((r) => r.payment_status === activeTab);

  return (
    <div className="min-h-screen bg-background">
      <div className="h-1 w-full bg-linear-to-r from-brand-orange-dark via-brand-orange to-brand-blue" />
      <div className="max-w-400 mx-auto p-6">
        <AdminSectionNav active="cohort" />

        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-brand-orange-dark to-brand-orange text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                {COHORT_NAME}
              </h1>
              <div className="flex items-center gap-2 mt-1.5">
                <Badge variant="outline">{counts.all} total</Badge>
                <Badge variant="success">{counts.paid} paid</Badge>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <RefreshButton />
            <LogoutButton />
          </div>
        </div>

        <nav className="inline-flex items-center gap-1 mb-4 p-1 bg-muted rounded-full">
          {STATUS_TABS.map((tab) => {
            const isActive = tab === activeTab;
            const href =
              tab === "all" ? "/admin/cohort" : `/admin/cohort?status=${tab}`;
            return (
              <Link
                key={tab}
                href={href}
                className={`px-4 py-2 text-sm font-semibold capitalize rounded-full transition ${
                  isActive
                    ? "bg-brand-orange-dark text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab}{" "}
                <span
                  className={
                    isActive ? "text-white/80" : "text-muted-foreground"
                  }
                >
                  ({counts[tab]})
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="bg-card rounded-xl shadow-lg">
          <Table>
            <TableHeader>
              <TableRow className="sticky top-0 z-10 divide-x divide-border bg-card">
                {COLUMNS.map((column) => (
                  <TableHead key={column}>{column}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => {
                const badge =
                  STATUS_BADGE[r.payment_status as keyof typeof STATUS_BADGE] ??
                  STATUS_BADGE.pending;
                return (
                  <TableRow key={r.id} className="divide-x divide-border">
                    <TableCell className="font-mono font-semibold text-brand-orange-dark">
                      {formatCohortRegistrationId(r.registration_number)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(r.created_at).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      {r.first_name} {r.last_name}
                    </TableCell>
                    <TableCell>{r.email}</TableCell>
                    <TableCell>{r.phone}</TableCell>
                    <TableCell>{r.gender}</TableCell>
                    <TableCell>{r.country}</TableCell>
                    <TableCell>{r.state}</TableCell>
                    <TableCell>{r.employment_status}</TableCell>
                    <TableCell>{r.education_level}</TableCell>
                    <TableCell>{r.course}</TableCell>
                    <TableCell>{r.prior_experience}</TableCell>
                    <TableCell>{r.job_support}</TableCell>
                    <TableCell>{r.referral_code || "—"}</TableCell>
                    <TableCell>₦{r.amount.toLocaleString()}</TableCell>
                    <TableCell className="font-mono text-xs">
                      {r.payment_reference}
                    </TableCell>
                    <TableCell>
                      <Badge variant={badge.variant}>{badge.label}</Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
              {rows.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={COLUMNS.length}
                    className="py-16 text-center"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <GraduationCap className="h-8 w-8 text-muted-foreground/40" />
                      <p className="text-sm font-medium text-foreground">
                        No registrations
                        {activeTab !== "all"
                          ? ` with status "${activeTab}"`
                          : " yet"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        New submissions will show up here automatically.
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
