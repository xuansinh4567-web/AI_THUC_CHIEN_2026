"use client";

import { useState } from "react";
import type { Role } from "@team-web/contract";

const FALLBACK_BG: Record<Role, string> = {
  PM: "from-blue-600 to-indigo-700",
  BA: "from-violet-600 to-purple-700",
  FE: "from-emerald-600 to-teal-700",
  BE: "from-orange-500 to-amber-600",
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return (parts[0]?.slice(0, 2) ?? "?").toUpperCase();
  const first = parts[0]?.[0] ?? "";
  const last = parts[parts.length - 1]?.[0] ?? "";
  return `${first}${last}`.toUpperCase();
}

export function MemberAvatar({
  src,
  name,
  role,
  sizeClass = "h-14 w-14 text-base",
}: {
  src: string;
  name: string;
  role: Role;
  sizeClass?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        aria-label={name}
        className={`flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br font-bold text-white shadow-sm ${FALLBACK_BG[role]} ${sizeClass}`}
      >
        {getInitials(name)}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`Ảnh đại diện của ${name}`}
      onError={() => setFailed(true)}
      className={`shrink-0 rounded-2xl border border-slate-200 bg-slate-100 object-cover shadow-sm ${sizeClass}`}
    />
  );
}
