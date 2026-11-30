import Link from "next/link";
import { Mail, Settings2, Users } from "lucide-react";
import { TEAM_CONTACT_EMAIL } from "@team-web/contract";

export function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2.5 font-bold tracking-tight text-slate-900 hover:text-blue-700"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-700 text-white shadow-sm">
            <Users className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="truncate text-base sm:text-lg">AI Thực Chiến Team</span>
        </Link>

        <nav aria-label="Điều hướng chính" className="flex shrink-0 items-center gap-2 sm:gap-3">
          <Link
            href="/#team-members"
            className="hidden rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:inline-flex"
          >
            Đội ngũ
          </Link>
          <a
            href={`mailto:${TEAM_CONTACT_EMAIL}`}
            className="hidden items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-blue-700 md:inline-flex"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>{TEAM_CONTACT_EMAIL}</span>
          </a>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-semibold text-slate-800 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
          >
            <Settings2 className="h-4 w-4" aria-hidden="true" />
            <span>Admin CMS</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
