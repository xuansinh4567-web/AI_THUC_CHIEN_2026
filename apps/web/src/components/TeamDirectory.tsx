"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  Mail,
  RefreshCw,
  Rocket,
  Send,
  Users,
  Zap,
} from "lucide-react";
import { ROLES, TEAM_CONTACT_EMAIL, type Member, type Role, type RoleFilter } from "@team-web/contract";
import { fetchMembers } from "@/lib/api";
import { MemberAvatar } from "./MemberAvatar";
import { RoleBadge } from "./RoleBadge";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; members: Member[] };

const FILTER_OPTIONS: readonly RoleFilter[] = ["ALL", ...ROLES];

const FILTER_LABELS: Record<RoleFilter, string> = {
  ALL: "All",
  PM: "PM",
  BA: "BA",
  FE: "FE",
  BE: "BE",
};

const DISCIPLINE_TRACKS: readonly {
  role: Role;
  title: string;
  track: string;
  desc: string;
  badgeClass: string;
  trackClass: string;
}[] = [
  {
    role: "PM",
    title: "Product Strategy",
    track: "Lead Track",
    desc: "Roadmap, Scope control, Deliveries & Agile OKRs",
    badgeClass: "bg-[#EEF2FF] text-[#4338CA]",
    trackClass: "text-[#4338CA]",
  },
  {
    role: "BA",
    title: "Systems Analysis",
    track: "Spec Track",
    desc: "PRD / FRD, User Stories, Acceptance Criteria",
    badgeClass: "bg-[#F5F3FF] text-[#6D28D9]",
    trackClass: "text-[#6D28D9]",
  },
  {
    role: "FE",
    title: "Frontend Architecture",
    track: "UI Track",
    desc: "Next.js App Router, Tailwind CSS & Responsive UI",
    badgeClass: "bg-[#ECFDF5] text-[#059669]",
    trackClass: "text-[#059669]",
  },
  {
    role: "BE",
    title: "Backend & Data Core",
    track: "Data Track",
    desc: "Node 24 LTS, Zod Contract, SQLite & Docker",
    badgeClass: "bg-[#FFFBEB] text-[#D97706]",
    trackClass: "text-[#D97706]",
  },
];

const CARD_ACCENT_LINK: Record<Role, string> = {
  PM: "text-[#4338CA] group-hover:text-[#1d4ed8]",
  BA: "text-[#6D28D9] group-hover:text-[#1d4ed8]",
  FE: "text-[#059669] group-hover:text-[#1d4ed8]",
  BE: "text-[#D97706] group-hover:text-[#1d4ed8]",
};

export function TeamDirectory() {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [activeRole, setActiveRole] = useState<RoleFilter>("ALL");

  const load = useCallback(async () => {
    setState({ status: "loading" });
    try {
      const members = await fetchMembers("ALL");
      setState({ status: "success", members });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Không thể tải danh sách thành viên lúc này.";
      setState({ status: "error", message });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filteredMembers = useMemo(() => {
    if (state.status !== "success") return [];
    if (activeRole === "ALL") return state.members;
    return state.members.filter((m) => m.role === activeRole);
  }, [state, activeRole]);

  return (
    <div className="min-w-0">
      {/* Asymmetric Editorial Hero Bento */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 left-1/4 -z-10 h-[440px] w-[440px] rounded-full bg-blue-200/35 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/3 -right-24 -z-10 h-[360px] w-[360px] rounded-full bg-indigo-100/50 blur-[90px]"
        />

        <div className="mx-auto max-w-7xl px-4 pt-10 pb-12 sm:px-6 sm:pt-14 sm:pb-16 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left Column: Editorial & CTA (7 cols) */}
            <div className="min-w-0 space-y-6 lg:col-span-7">
              <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-slate-200/80 bg-white px-3.5 py-1.5 shadow-xs">
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#1d4ed8] opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#1d4ed8]" />
                </span>
                <span className="truncate font-mono text-[11px] font-semibold tracking-wider text-[#1d4ed8] uppercase">
                  ĐỘI NGŨ PHÁT TRIỂN SẢN PHẨM SỐ · PM · BA · FE · BE
                </span>
              </div>

              <div>
                <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#0b1c30] sm:text-5xl sm:leading-[1.12]">
                  AI Thực Chiến Team
                  <span className="mt-1.5 block font-display text-2xl font-semibold tracking-tight text-[#565e74] sm:text-3xl">
                    Biến ý tưởng thành sản phẩm chạy thật.
                  </span>
                </h1>

                <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#434655] sm:text-lg">
                  Chúng tôi là nhóm kỹ sư và chuyên gia sản phẩm tinh gọn 4 người, vận hành theo
                  mô hình Cross-Functional tự chủ: từ hoạch định chiến lược (PM), phân tích yêu cầu
                  (BA), kiến trúc giao diện (FE) đến API &amp; dữ liệu bền vững (BE).
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#team-members"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1d4ed8] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0037b0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8]"
                >
                  <span>Khám phá đội ngũ</span>
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </a>

                <a
                  href={`mailto:${TEAM_CONTACT_EMAIL}`}
                  className="inline-flex max-w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 font-mono text-xs font-semibold text-[#0b1c30] shadow-xs transition hover:border-blue-300 hover:bg-[#eff4ff] hover:text-[#1d4ed8] sm:text-sm"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#1d4ed8]" aria-hidden="true" />
                  <span className="truncate">{TEAM_CONTACT_EMAIL}</span>
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-3 py-1.5 font-mono text-xs font-medium text-[#0b1c30] shadow-2xs">
                  <Zap className="h-3.5 w-3.5 text-[#1d4ed8]" aria-hidden="true" />
                  4 Roles Cross-Functional
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-3 py-1.5 font-mono text-xs font-medium text-[#0b1c30] shadow-2xs">
                  <RefreshCw className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
                  Weekly Sprint Cadence
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-3 py-1.5 font-mono text-xs font-medium text-[#0b1c30] shadow-2xs">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  E2E &amp; Contract Verified
                </span>
              </div>
            </div>

            {/* Right Column: Studio Operating Model Bento Card (5 cols) */}
            <aside className="min-w-0 lg:col-span-5">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex items-start justify-between gap-3 pb-4">
                  <div>
                    <span className="block font-mono text-[11px] font-semibold tracking-wider text-[#565e74] uppercase">
                      Hạ tầng triển khai
                    </span>
                    <h2 className="mt-0.5 font-display text-base font-bold text-[#0b1c30] sm:text-lg">
                      MÔ HÌNH VẬN HÀNH &amp; NĂNG LỰC
                    </h2>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                    ACTIVE 4/4
                  </span>
                </div>

                <div className="space-y-2.5">
                  {DISCIPLINE_TRACKS.map((item) => (
                    <div
                      key={item.role}
                      className="flex items-start gap-3 rounded-xl bg-[#eff4ff]/80 p-3 transition hover:bg-[#e5eeff]"
                    >
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${item.badgeClass}`}
                      >
                        {item.role}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate font-display text-sm font-semibold text-[#0b1c30]">
                            {item.title}
                          </span>
                          <span className={`shrink-0 font-mono text-[11px] font-medium ${item.trackClass}`}>
                            {item.track}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-[#434655]">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 rounded-xl bg-[#f8f9ff] p-3">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="font-semibold text-slate-500 uppercase">Delivery Rhythm</span>
                    <span className="font-semibold text-[#1d4ed8]">Weekly Release Cycle</span>
                  </div>
                  <div className="mt-2 grid grid-cols-4 gap-1.5">
                    <div className="h-1.5 rounded-full bg-[#4338CA]" />
                    <div className="h-1.5 rounded-full bg-[#6D28D9]" />
                    <div className="h-1.5 rounded-full bg-[#059669]" />
                    <div className="h-1.5 rounded-full bg-[#D97706]" />
                  </div>
                  <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-500">
                    <span>Strategy</span>
                    <span>Spec</span>
                    <span>Design</span>
                    <span>Deploy</span>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Editorial Divider */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4">
          <div className="h-px flex-1 bg-slate-200/80" />
          <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-3.5 py-1 font-mono text-[11px] font-semibold tracking-widest text-[#565e74] uppercase shadow-2xs">
            <Users className="h-3.5 w-3.5 text-[#1d4ed8]" aria-hidden="true" />
            <span>The Core Talents</span>
          </div>
          <div className="h-px flex-1 bg-slate-200/80" />
        </div>
      </div>

      {/* Team Grid Section */}
      <section
        id="team-members"
        aria-labelledby="team-members-heading"
        className="mx-auto max-w-7xl scroll-mt-20 px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="font-mono text-xs font-semibold tracking-wider text-[#1d4ed8] uppercase">
              [ 01 // NHÂN SỰ NÒNG CỐT ]
            </div>
            <h2
              id="team-members-heading"
              className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0b1c30] sm:text-3xl"
            >
              Thành viên chủ chốt
            </h2>
            <p className="mt-1.5 text-sm text-[#434655] sm:text-base">
              4 trụ cột phối hợp chặt chẽ, lọc theo vai trò để xem năng lực, kinh nghiệm và kênh
              liên hệ từng thành viên.
            </p>
          </div>

          <div
            role="group"
            aria-label="Lọc thành viên theo vai trò"
            className="flex flex-wrap items-center gap-1.5 self-start rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-2xs lg:self-auto"
          >
            {FILTER_OPTIONS.map((role) => {
              const isActive = activeRole === role;
              return (
                <button
                  key={role}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveRole(role)}
                  className={`rounded-xl px-3.5 py-1.5 font-mono text-xs font-semibold transition ${
                    isActive
                      ? "bg-[#1d4ed8] text-white shadow-xs"
                      : "text-[#434655] hover:bg-[#eff4ff] hover:text-[#0b1c30]"
                  }`}
                >
                  {FILTER_LABELS[role]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Loading State */}
        {state.status === "loading" && (
          <div
            data-testid="team-loading-skeleton"
            aria-label="Đang tải danh sách thành viên"
            className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4"
          >
            {[0, 1, 2, 3].map((slot) => (
              <div
                key={slot}
                className="animate-pulse rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="h-5 w-24 rounded-full bg-slate-200" />
                  <div className="h-4 w-8 rounded bg-slate-200" />
                </div>
                <div className="mt-4 flex items-center gap-3.5">
                  <div className="h-14 w-14 rounded-2xl bg-slate-200" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-3/4 rounded bg-slate-200" />
                    <div className="h-3.5 w-1/2 rounded bg-slate-200" />
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  <div className="h-3.5 w-full rounded bg-slate-200" />
                  <div className="h-3.5 w-5/6 rounded bg-slate-200" />
                </div>
                <div className="mt-5 flex gap-2">
                  <div className="h-6 w-16 rounded-md bg-slate-200" />
                  <div className="h-6 w-16 rounded-md bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {state.status === "error" && (
          <div
            data-testid="team-error-state"
            role="alert"
            className="mt-8 rounded-2xl border border-rose-200 bg-rose-50/90 p-6 text-center sm:p-8"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-700">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="mt-3 font-display text-lg font-bold text-[#0b1c30]">
              Không thể tải dữ liệu đội ngũ
            </h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-rose-800">{state.message}</p>
            <button
              type="button"
              onClick={() => void load()}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-800"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Thử lại</span>
            </button>
          </div>
        )}

        {/* Empty State */}
        {state.status === "success" && filteredMembers.length === 0 && (
          <div
            data-testid="team-empty-state"
            className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#eff4ff] text-[#1d4ed8]">
              <Users className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="mt-3 font-display text-lg font-bold text-[#0b1c30]">
              Chưa có thành viên phù hợp
            </h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-[#434655]">
              {activeRole === "ALL"
                ? "Danh sách thành viên hiện đang trống. Bạn có thể thêm thành viên mới từ trang Admin CMS."
                : `Hiện chưa có thành viên nào thuộc vai trò ${activeRole}.`}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              {activeRole !== "ALL" && (
                <button
                  type="button"
                  onClick={() => setActiveRole("ALL")}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-[#0b1c30] hover:bg-slate-50"
                >
                  Xem tất cả vai trò
                </button>
              )}
              <Link
                href="/admin"
                className="rounded-xl bg-[#1d4ed8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0037b0]"
              >
                Mở Admin CMS
              </Link>
            </div>
          </div>
        )}

        {/* Success Grid */}
        {state.status === "success" && filteredMembers.length > 0 && (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {filteredMembers.map((member, index) => (
              <article
                key={member.id}
                className="group flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200/85 bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
              >
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <RoleBadge role={member.role} compact />
                    <span className="font-mono text-xs font-medium text-slate-400">
                      #{String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center gap-3.5">
                    <MemberAvatar
                      src={member.avatarUrl}
                      name={member.name}
                      role={member.role}
                      showOnlineDot
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="break-words font-display text-lg leading-snug font-bold text-[#0b1c30]">
                        {member.name}
                      </h3>
                    </div>
                  </div>

                  <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-[#434655]">
                    {member.bio}
                  </p>

                  <div className="mt-4">
                    <span className="block font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                      Kỹ năng cốt lõi
                    </span>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {member.skills.slice(0, 4).map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md bg-[#eff4ff] px-2 py-0.5 font-mono text-[11px] font-medium text-[#0b1c30]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <Link
                    href={`/members/${member.id}`}
                    aria-label={`Xem chi tiết ${member.name}`}
                    className={`inline-flex w-full items-center justify-between font-mono text-xs font-semibold transition ${CARD_ACCENT_LINK[member.role]}`}
                  >
                    <span>Xem chi tiết &amp; Liên hệ</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Dark Obsidian Collaboration Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 rounded-3xl bg-[#0b1c30] p-6 text-white shadow-lg sm:p-10 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-wider text-blue-300 uppercase">
              <Rocket className="h-4 w-4" aria-hidden="true" />
              <span>Hợp tác &amp; triển khai nhanh</span>
            </div>
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Bạn có dự án cần hiện thực hóa nhanh chóng?
            </h2>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              AI Thực Chiến Team sẵn sàng đồng hành từ khâu phân tích ý tưởng đến khi sản phẩm vận
              hành thực tế với kiểm thử tự động hàng tuần.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${TEAM_CONTACT_EMAIL}?subject=Hop%20tac%20du%20an%20cung%20AI%20Thuc%20Chien%20Team`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1d4ed8] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-500"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Gửi brief dự án</span>
            </a>
            <a
              href={`mailto:${TEAM_CONTACT_EMAIL}`}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-3 font-mono text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
            >
              <Mail className="h-4 w-4 text-blue-300" aria-hidden="true" />
              <span>{TEAM_CONTACT_EMAIL}</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
