import Link from "next/link";

const SECTIONS = [
  { key: "law", label: "Law School", href: "/admin" },
  { key: "cohort", label: "Tech Cohort", href: "/admin/cohort" },
] as const;

export default function AdminSectionNav({
  active,
}: {
  active: (typeof SECTIONS)[number]["key"];
}) {
  return (
    <nav className="inline-flex items-center gap-1 mb-6 p-1 rounded-xl border border-border bg-card shadow-sm">
      {SECTIONS.map((section) => {
        const isActive = section.key === active;
        return (
          <Link
            key={section.key}
            href={section.href}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition ${
              isActive
                ? "bg-linear-to-r from-brand-orange-dark to-brand-orange text-white shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {section.label}
          </Link>
        );
      })}
    </nav>
  );
}
