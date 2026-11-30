"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  Code2,
  ExternalLink,
  FolderGit2,
  Mail,
  RefreshCw,
  UserX,
} from "lucide-react";
import type { Member } from "@team-web/contract";
import { fetchMemberById } from "@/lib/api";
import { MemberAvatar } from "./MemberAvatar";
import { RoleBadge } from "./RoleBadge";

type DetailState =
  | { status: "loading" }
  | { status: "not_found" }
  | { status: "error"; message: string }
  | { status: "success"; member: Member };

export function MemberDetailView({ memberId }: { memberId: string }) {
  const [state, setState] = useState<DetailState>({ status: "loading" });

  const load = useCallback(async () => {
    setState({ status: "loading" });
    try {
      const member = await fetchMemberById(memberId);
      if (!member) {
        setState({ status: "not_found" });
        return;
      }
      setState({ status: "success", member });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Không thể tải hồ sơ thành viên lúc này.";
      setState({ status: "error", message });
    }
  }, [memberId]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white px-4 py-2 text-sm font-semibold text-[#0b1c30] shadow-2xs transition hover:border-blue-300 hover:text-[#1d4ed8]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Quay lại danh sách</span>
        </Link>

        <span className="font-mono text-xs font-semibold tracking-wider text-[#1d4ed8] uppercase">
          [ HỒ SƠ KỸ THUẬT ]
        </span>
      </div>

      {state.status === "loading" && (
        <div
          data-testid="member-detail-loading"
          className="animate-pulse rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="h-20 w-20 rounded-2xl bg-slate-200" />
            <div className="flex-1 space-y-3">
              <div className="h-5 w-32 rounded-full bg-slate-200" />
              <div className="h-7 w-64 rounded bg-slate-200" />
            </div>
          </div>
          <div className="mt-6 space-y-2.5">
            <div className="h-4 w-full rounded bg-slate-200" />
            <div className="h-4 w-5/6 rounded bg-slate-200" />
          </div>
        </div>
      )}

      {state.status === "not_found" && (
        <div
          data-testid="member-not-found"
          className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xs sm:p-12"
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#eff4ff] text-[#1d4ed8]">
            <UserX className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-[#0b1c30]">
            404 — Không tìm thấy thành viên
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#434655]">
            Hồ sơ với mã{" "}
            <code className="rounded bg-[#eff4ff] px-1.5 py-0.5 font-mono text-xs">{memberId}</code>{" "}
            không tồn tại hoặc đã được gỡ khỏi hệ thống.
          </p>
        </div>
      )}

      {state.status === "error" && (
        <div
          data-testid="member-detail-error"
          role="alert"
          className="rounded-3xl border border-rose-200 bg-rose-50/90 p-8 text-center"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-700">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-3 font-display text-lg font-bold text-[#0b1c30]">
            Không thể tải hồ sơ
          </h1>
          <p className="mt-1 text-sm text-rose-800">{state.message}</p>
          <button
            type="button"
            onClick={() => void load()}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-800"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Thử lại</span>
          </button>
        </div>
      )}

      {state.status === "success" && (
        <div className="space-y-6">
          {/* Header Dossier Card */}
          <article className="min-w-0 overflow-hidden rounded-3xl border border-slate-200/85 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
              <div className="flex min-w-0 flex-col gap-5 sm:flex-row sm:items-start">
                <MemberAvatar
                  src={state.member.avatarUrl}
                  name={state.member.name}
                  role={state.member.role}
                  sizeClass="h-20 w-20 text-2xl"
                  showOnlineDot
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <RoleBadge role={state.member.role} />
                    <span className="rounded bg-[#eff4ff] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#1d4ed8] uppercase">
                      Studio Core
                    </span>
                  </div>
                  <h1 className="mt-2.5 break-words font-display text-2xl font-extrabold tracking-tight text-[#0b1c30] sm:text-4xl">
                    {state.member.name}
                  </h1>
                  <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#434655] sm:text-base">
                    {state.member.bio}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex shrink-0 flex-col gap-2.5 sm:min-w-[240px]">
                <a
                  href={`mailto:${state.member.contacts.email}`}
                  className="inline-flex max-w-full items-center justify-center gap-2 rounded-xl bg-[#1d4ed8] px-4 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-[#0037b0]"
                >
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{state.member.contacts.email}</span>
                </a>

                <div className="grid grid-cols-2 gap-2">
                  {state.member.contacts.linkedin && (
                    <a
                      href={state.member.contacts.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-[#f8f9ff] px-3 py-2.5 font-mono text-xs font-semibold text-[#0b1c30] transition hover:border-blue-300 hover:text-[#1d4ed8]"
                    >
                      <span>LinkedIn</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}

                  {state.member.contacts.github && (
                    <a
                      href={state.member.contacts.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-[#f8f9ff] px-3 py-2.5 font-mono text-xs font-semibold text-[#0b1c30] transition hover:border-blue-300 hover:text-[#1d4ed8]"
                    >
                      <span>GitHub</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Metadata Strip */}
            <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl bg-[#f8f9ff] p-4 sm:grid-cols-3">
              <div>
                <span className="block font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                  Chuyên môn chính
                </span>
                <span className="mt-0.5 block font-display text-sm font-bold text-[#0b1c30]">
                  Vai trò {state.member.role}
                </span>
              </div>
              <div>
                <span className="block font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                  Số kỹ năng cốt lõi
                </span>
                <span className="mt-0.5 block font-display text-sm font-bold text-[#0b1c30]">
                  {state.member.skills.length} công nghệ &amp; năng lực
                </span>
              </div>
              <div>
                <span className="block font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                  Trạng thái
                </span>
                <span className="mt-0.5 inline-flex items-center gap-1.5 font-display text-sm font-bold text-emerald-700">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Sẵn sàng nhận dự án mới
                </span>
              </div>
            </div>
          </article>

          {/* Two-Column Body */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Column: Skills (4 cols) */}
            <div className="space-y-6 lg:col-span-4">
              <section
                aria-labelledby="skills-heading"
                className="rounded-3xl border border-slate-200/85 bg-white p-6 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Code2 className="h-4 w-4 text-[#1d4ed8]" aria-hidden="true" />
                    <h2 id="skills-heading" className="font-display text-base font-bold text-[#0b1c30]">
                      Kỹ năng chuyên môn
                    </h2>
                  </div>
                  <span className="font-mono text-[10px] font-semibold text-slate-400 uppercase">
                    STACK
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {state.member.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-slate-200/80 bg-[#eff4ff] px-3 py-1.5 font-mono text-xs font-medium text-[#0b1c30]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </section>
            </div>

            {/* Right Column: Experience + Featured Projects (8 cols) */}
            <div className="space-y-6 lg:col-span-8">
              <section
                aria-labelledby="experience-heading"
                className="rounded-3xl border border-slate-200/85 bg-white p-6 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="block font-mono text-[10px] font-semibold tracking-wider text-[#1d4ed8] uppercase">
                      Hành trình chuyên môn
                    </span>
                    <h2
                      id="experience-heading"
                      className="mt-0.5 flex items-center gap-2 font-display text-xl font-bold text-[#0b1c30]"
                    >
                      <Briefcase className="h-5 w-5 text-[#1d4ed8]" aria-hidden="true" />
                      <span>Kinh nghiệm nổi bật</span>
                    </h2>
                  </div>
                </div>

                <ul className="mt-5 space-y-3 border-l-2 border-slate-200 pl-4">
                  {state.member.experience.map((item) => (
                    <li
                      key={item}
                      className="relative rounded-2xl border border-slate-100 bg-[#f8f9ff] p-4 text-sm leading-relaxed text-[#434655] sm:text-base"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute top-5 -left-[23px] h-3 w-3 rounded-full border-2 border-white bg-[#1d4ed8]"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section
                aria-labelledby="projects-heading"
                className="rounded-3xl border border-slate-200/85 bg-white p-6 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="block font-mono text-[10px] font-semibold tracking-wider text-[#1d4ed8] uppercase">
                      Showcase thực chiến
                    </span>
                    <h2
                      id="projects-heading"
                      className="mt-0.5 flex items-center gap-2 font-display text-xl font-bold text-[#0b1c30]"
                    >
                      <FolderGit2 className="h-5 w-5 text-[#1d4ed8]" aria-hidden="true" />
                      <span>Dự án tiêu biểu cá nhân</span>
                    </h2>
                  </div>
                  <span className="rounded bg-[#eff4ff] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#1d4ed8]">
                    [ {String(state.member.featuredProjects.length).padStart(2, "0")} TIÊU BIỂU ]
                  </span>
                </div>

                {state.member.featuredProjects.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-500">Chưa cập nhật dự án tiêu biểu.</p>
                ) : (
                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {state.member.featuredProjects.map((project) => (
                      <div
                        key={project.title}
                        className="rounded-2xl border border-slate-200/80 bg-[#f8f9ff] p-5 transition hover:border-blue-300 hover:bg-white"
                      >
                        <span className="inline-block rounded-md bg-[#eff4ff] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#1d4ed8]">
                          {project.roleInProject}
                        </span>
                        <h3 className="mt-2.5 font-display text-base font-bold text-[#0b1c30]">
                          {project.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#434655]">
                          {project.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>

          {/* Bottom Cobalt Collaboration Banner */}
          <div className="flex flex-col justify-between gap-5 rounded-3xl bg-[#1d4ed8] p-6 text-white shadow-md sm:p-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <span className="font-mono text-[11px] font-semibold tracking-wider text-blue-200 uppercase">
                Kết nối kỹ thuật trực tiếp
              </span>
              <h2 className="mt-1 font-display text-xl font-bold sm:text-2xl">
                Bạn muốn đồng hành cùng {state.member.name} trong dự án tiếp theo?
              </h2>
            </div>
            <a
              href={`mailto:${state.member.contacts.email}`}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 font-mono text-xs font-bold text-[#1d4ed8] shadow-xs transition hover:bg-blue-50 sm:text-sm"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>{state.member.contacts.email}</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
