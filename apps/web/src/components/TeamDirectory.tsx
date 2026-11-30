"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowDown, ArrowRight, Mail, RefreshCw, Sparkles, Users } from "lucide-react";
import { ROLES, TEAM_CONTACT_EMAIL, type Member, type RoleFilter } from "@team-web/contract";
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
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-white via-slate-50/70 to-slate-100/60">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold tracking-wide text-blue-700">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              ĐỘI NGŨ PHÁT TRIỂN SẢN PHẨM SỐ · PM · BA · FE · BE
            </span>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-tight">
              AI Thực Chiến Team — Biến ý tưởng thành sản phẩm chạy thật
            </h1>

            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              Nhóm 4 chuyên môn tinh gọn phối hợp chặt chẽ theo chu trình SDLC hiện đại: từ phân tích
              nghiệp vụ rõ ràng, thiết kế trải nghiệm mượt mà đến xây dựng hệ thống API bền vững và
              kiểm thử tự động.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#team-members"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                <span>Khám phá đội ngũ</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href={`mailto:${TEAM_CONTACT_EMAIL}`}
                className="inline-flex max-w-full items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 shadow-xs transition hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-700"
              >
                <Mail className="h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />
                <span className="truncate">{TEAM_CONTACT_EMAIL}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Team Grid Section */}
      <section
        id="team-members"
        aria-labelledby="team-members-heading"
        className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="team-members-heading"
              className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
            >
              Thành viên chủ chốt
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
              Lọc theo vai trò để xem năng lực, kinh nghiệm và kênh liên hệ từng thành viên.
            </p>
          </div>

          <div
            role="group"
            aria-label="Lọc thành viên theo vai trò"
            className="flex flex-wrap gap-2"
          >
            {FILTER_OPTIONS.map((role) => {
              const isActive = activeRole === role;
              return (
                <button
                  key={role}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveRole(role)}
                  className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                    isActive
                      ? "bg-slate-900 text-white shadow-xs"
                      : "border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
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
                className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex items-center gap-3.5">
                  <div className="h-14 w-14 rounded-2xl bg-slate-200" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-3/4 rounded bg-slate-200" />
                    <div className="h-4 w-1/2 rounded bg-slate-200" />
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  <div className="h-3.5 w-full rounded bg-slate-200" />
                  <div className="h-3.5 w-5/6 rounded bg-slate-200" />
                </div>
                <div className="mt-5 flex gap-2">
                  <div className="h-6 w-16 rounded-full bg-slate-200" />
                  <div className="h-6 w-16 rounded-full bg-slate-200" />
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
            className="mt-8 rounded-2xl border border-rose-200 bg-rose-50/80 p-6 text-center sm:p-8"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-700">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="mt-3 text-lg font-semibold text-slate-900">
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
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <Users className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="mt-3 text-lg font-semibold text-slate-900">
              Chưa có thành viên phù hợp
            </h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
              {activeRole === "ALL"
                ? "Danh sách thành viên hiện đang trống. Bạn có thể thêm thành viên mới từ trang Admin CMS."
                : `Hiện chưa có thành viên nào thuộc vai trò ${activeRole}.`}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              {activeRole !== "ALL" && (
                <button
                  type="button"
                  onClick={() => setActiveRole("ALL")}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Xem tất cả vai trò
                </button>
              )}
              <Link
                href="/admin"
                className="rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
              >
                Mở Admin CMS
              </Link>
            </div>
          </div>
        )}

        {/* Success Grid */}
        {state.status === "success" && filteredMembers.length > 0 && (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {filteredMembers.map((member) => (
              <article
                key={member.id}
                className="group flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
              >
                <div className="min-w-0">
                  <div className="flex items-start gap-3.5">
                    <MemberAvatar src={member.avatarUrl} name={member.name} role={member.role} />
                    <div className="min-w-0 flex-1">
                      <RoleBadge role={member.role} compact />
                      <h3 className="mt-1.5 break-words text-lg leading-snug font-bold text-slate-900">
                        {member.name}
                      </h3>
                    </div>
                  </div>

                  <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-slate-600">
                    {member.bio}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {member.skills.slice(0, 4).map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <Link
                    href={`/members/${member.id}`}
                    aria-label={`Xem chi tiết ${member.name}`}
                    className="inline-flex w-full items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-800 transition group-hover:bg-blue-50 group-hover:text-blue-700"
                  >
                    <span>Xem chi tiết</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
