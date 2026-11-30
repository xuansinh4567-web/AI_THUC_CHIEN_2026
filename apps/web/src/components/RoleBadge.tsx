import type { Role } from "@team-web/contract";

const ROLE_STYLES: Record<Role, { label: string; classes: string }> = {
  PM: {
    label: "PM · Product & Project",
    classes: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  BA: {
    label: "BA · Business Analyst",
    classes: "bg-violet-50 text-violet-700 border-violet-200",
  },
  FE: {
    label: "FE · Frontend Engineer",
    classes: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  BE: {
    label: "BE · Backend Engineer",
    classes: "bg-amber-50 text-amber-800 border-amber-200",
  },
};

export function RoleBadge({ role, compact = false }: { role: Role; compact?: boolean }) {
  const style = ROLE_STYLES[role];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide ${style.classes}`}
    >
      {compact ? role : style.label}
    </span>
  );
}
