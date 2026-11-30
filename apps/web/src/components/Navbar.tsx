import Link from "next/link";
import { Mail, Shield, Terminal } from "lucide-react";
import { TEAM_CONTACT_EMAIL } from "@team-web/contract";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(11,28,48,0.04)]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-2.5 text-[#0b1c30] transition hover:opacity-90"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1d4ed8] text-white shadow-xs transition group-hover:bg-[#0037b0]">
            <Terminal className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block truncate font-display text-base font-bold tracking-tight text-[#0b1c30] sm:text-lg">
              AI Thực Chiến Team
            </span>
            <span className="hidden font-mono text-[10px] font-medium tracking-wider text-slate-500 uppercase sm:block">
              STUDIO · V2.4
            </span>
          </span>
        </Link>

        <nav aria-label="Điều hướng chính" className="flex shrink-0 items-center gap-2 sm:gap-3">
          <Link
            href="/#team-members"
            className="hidden rounded-lg px-3 py-1.5 text-sm font-semibold text-[#1d4ed8] transition hover:bg-[#eff4ff] sm:inline-flex"
          >
            Đội ngũ
          </Link>
          <a
            href={`mailto:${TEAM_CONTACT_EMAIL}`}
            className="hidden items-center gap-1.5 rounded-lg border border-slate-200/80 bg-[#eff4ff] px-3 py-1.5 font-mono text-xs font-medium text-[#434655] transition hover:border-blue-300 hover:text-[#1d4ed8] md:inline-flex"
          >
            <Mail className="h-3.5 w-3.5 text-[#1d4ed8]" aria-hidden="true" />
            <span>{TEAM_CONTACT_EMAIL}</span>
          </a>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0b1c30] px-3.5 py-2 font-mono text-xs font-semibold text-white shadow-xs transition hover:bg-[#1d4ed8]"
          >
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Admin CMS</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
