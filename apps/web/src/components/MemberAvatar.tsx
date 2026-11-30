"use client";

import { useState } from "react";
import type { Role } from "@team-web/contract";

const FALLBACK_STYLES: Record<Role, string> = {
  PM: "bg-[#EEF2FF] text-[#4338CA] border-[#C7D2FE]",
  BA: "bg-[#F5F3FF] text-[#6D28D9] border-[#DDD6FE]",
  FE: "bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]",
  BE: "bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]",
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
  showOnlineDot = false,
}: {
  src: string;
  name: string;
  role: Role;
  sizeClass?: string;
  showOnlineDot?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="relative inline-flex shrink-0">
      {failed || !src ? (
        <div
          aria-label={name}
          className={`flex shrink-0 items-center justify-center rounded-2xl border font-display font-bold shadow-xs ${FALLBACK_STYLES[role]} ${sizeClass}`}
        >
          {getInitials(name)}
        </div>
      ) : (
        <img
          src={src}
          alt={`Ảnh đại diện của ${name}`}
          onError={() => setFailed(true)}
          className={`shrink-0 rounded-2xl border border-slate-200/90 bg-slate-100 object-cover shadow-xs ${sizeClass}`}
        />
      )}
      {showOnlineDot && (
        <span
          aria-hidden="true"
          className="absolute -right-0.5 -bottom-0.5 h-3.5 w-3.5 rounded-full bg-emerald-500 ring-2 ring-white"
        />
      )}
    </div>
  );
}
