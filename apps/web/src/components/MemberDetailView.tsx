"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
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
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-xs transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Quay lại danh sách</span>
        </Link>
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
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-600">
            <UserX className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            404 — Không tìm thấy thành viên
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Hồ sơ với mã <code className="rounded bg-slate-100 px-1.5 py-0.5">{memberId}</code>{" "}
            không tồn tại hoặc đã được gỡ khỏi hệ thống.
          </p>
        </div>
      )}

      {state.status === "error" && (
        <div
          data-testid="member-detail-error"
          role="alert"
          className="rounded-3xl border border-rose-200 bg-rose-50/80 p-8 text-center"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-700">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-3 text-lg font-semibold text-slate-900">Không thể tải hồ sơ</h1>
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
        <article className="min-w-0 overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm">
          {/* Header Banner */}
          <div className="border-b border-slate-100 bg-gradient-to-r from-slate-50 via-white to-blue-50/50 p-6 sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <MemberAvatar
                src={state.member.avatarUrl}
                name={state.member.name}
                role={state.member.role}
                sizeClass="h-20 w-20 text-xl"
              />
              <div className="min-w-0 flex-1">
                <RoleBadge role={state.member.role} />
                <h1 className="mt-2.5 break-words text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  {state.member.name}
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                  {state.member.bio}
                </p>
              </div>
            </div>

            {/* Contact Links */}
            <div className="mt-6 flex flex-wrap gap-2.5">
              <a
                href={`mailto:${state.member.contacts.email}`}
                className="inline-flex max-w-full items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-800"
              >
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{state.member.contacts.email}</span>
              </a>

              {state.member.contacts.linkedin && (
                <a
                  href={state.member.contacts.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-700"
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
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-700"
                >
                  <span>GitHub</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>

          {/* Body Content */}
          <div className="space-y-8 p-6 sm:p-8">
            <section aria-labelledby="skills-heading">
              <h2 id="skills-heading" className="text-sm font-bold tracking-wider text-slate-500 uppercase">
                Kỹ năng chuyên môn
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {state.member.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-800"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </section>

            <section aria-labelledby="experience-heading">
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-blue-700" aria-hidden="true" />
                <h2
                  id="experience-heading"
                  className="text-sm font-bold tracking-wider text-slate-500 uppercase"
                >
                  Kinh nghiệm nổi bật
                </h2>
              </div>
              <ul className="mt-3 space-y-2.5">
                {state.member.experience.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-700 sm:text-base"
                  >
                    <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="projects-heading">
              <div className="flex items-center gap-2">
                <FolderGit2 className="h-4 w-4 text-blue-700" aria-hidden="true" />
                <h2
                  id="projects-heading"
                  className="text-sm font-bold tracking-wider text-slate-500 uppercase"
                >
                  Dự án tiêu biểu cá nhân
                </h2>
              </div>

              {state.member.featuredProjects.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">Chưa cập nhật dự án tiêu biểu.</p>
              ) : (
                <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {state.member.featuredProjects.map((project) => (
                    <div
                      key={project.title}
                      className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs"
                    >
                      <span className="inline-block rounded-lg bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                        {project.roleInProject}
                      </span>
                      <h3 className="mt-2 font-bold text-slate-900">{project.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">
                        {project.summary}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </article>
      )}
    </div>
  );
}
