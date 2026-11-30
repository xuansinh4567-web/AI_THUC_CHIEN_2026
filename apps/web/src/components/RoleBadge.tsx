import type { Role } from "@team-web/contract";

const ROLE_STYLES: Record<Role, { label: string; shortLabel: string; classes: string }> = {
  PM: {
    label: "Product Manager (PM)",
    shortLabel: "PM",
    classes: "bg-[#EEF2FF] text-[#4338CA] border-[#C7D2FE]",
  },
  BA: {
    label: "Business Analyst (BA)",
    shortLabel: "BA",
    classes: "bg-[#F5F3FF] text-[#6D28D9] border-[#DDD6FE]",
  },
  FE: {
    label: "Frontend Engineer (FE)",
    shortLabel: "FE",
    classes: "bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]",
  },
  BE: {
    label: "Backend Engineer (BE)",
    shortLabel: "BE",
    classes: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]",
  },
};

export function RoleBadge({ role, compact = false }: { role: Role; compact?: boolean }) {
  const style = ROLE_STYLES[role];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-wide ${style.classes}`}
    >
      {compact ? style.shortLabel : style.label}
    </span>
  );
}
