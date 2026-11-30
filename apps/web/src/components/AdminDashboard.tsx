"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Database,
  Edit3,
  KeyRound,
  Layers,
  Mail,
  Plus,
  RefreshCw,
  Trash2,
  Users,
  X,
} from "lucide-react";
import {
  CreateMemberInputSchema,
  ROLES,
  TEAM_CONTACT_EMAIL,
  UpdateMemberInputSchema,
  type FeaturedProject,
  type Member,
  type Role,
} from "@team-web/contract";
import { createMember, deleteMember, fetchMembers, updateMember } from "@/lib/api";
import { MemberAvatar } from "./MemberAvatar";
import { RoleBadge } from "./RoleBadge";

interface FormState {
  name: string;
  role: Role;
  avatarUrl: string;
  bio: string;
  skillsText: string;
  experienceText: string;
  projectTitle: string;
  projectSummary: string;
  projectRole: string;
  email: string;
  linkedin: string;
  github: string;
}

const DEFAULT_AVATAR = "https://api.dicebear.com/9.x/initials/svg?seed=TM&backgroundColor=2563eb";

function emptyForm(): FormState {
  return {
    name: "",
    role: "FE",
    avatarUrl: DEFAULT_AVATAR,
    bio: "",
    skillsText: "",
    experienceText: "",
    projectTitle: "",
    projectSummary: "",
    projectRole: "",
    email: TEAM_CONTACT_EMAIL,
    linkedin: "",
    github: "",
  };
}

function memberToForm(member: Member): FormState {
  const firstProj = member.featuredProjects[0];
  return {
    name: member.name,
    role: member.role,
    avatarUrl: member.avatarUrl,
    bio: member.bio,
    skillsText: member.skills.join(", "),
    experienceText: member.experience.join("\n"),
    projectTitle: firstProj?.title ?? "",
    projectSummary: firstProj?.summary ?? "",
    projectRole: firstProj?.roleInProject ?? "",
    email: member.contacts.email,
    linkedin: member.contacts.linkedin ?? "",
    github: member.contacts.github ?? "",
  };
}

function parseList(raw: string, delimiter: RegExp): string[] {
  return raw
    .split(delimiter)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function AdminDashboard() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [adminKey, setAdminKey] = useState("");
  const [editorMode, setEditorMode] = useState<"closed" | "create" | "edit">("closed");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [pendingDelete, setPendingDelete] = useState<Member | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null,
  );

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const items = await fetchMembers("ALL");
      setMembers(items);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Không thể tải danh sách thành viên.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const activeRolesCount = useMemo(() => new Set(members.map((m) => m.role)).size, [members]);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm());
    setFormError(null);
    setEditorMode("create");
  }

  function openEdit(member: Member) {
    setEditingId(member.id);
    setForm(memberToForm(member));
    setFormError(null);
    setEditorMode("edit");
  }

  function buildPayload() {
    const skills = parseList(form.skillsText, /[,;\n]/);
    const experience = parseList(form.experienceText, /\n/);
    const featuredProjects: FeaturedProject[] = [];
    if (form.projectTitle.trim() || form.projectSummary.trim() || form.projectRole.trim()) {
      featuredProjects.push({
        title: form.projectTitle.trim(),
        summary: form.projectSummary.trim(),
        roleInProject: form.projectRole.trim() || form.role,
      });
    }

    return {
      name: form.name.trim(),
      role: form.role,
      avatarUrl: form.avatarUrl.trim(),
      bio: form.bio.trim(),
      skills,
      experience,
      featuredProjects,
      contacts: {
        email: form.email.trim(),
        ...(form.linkedin.trim() ? { linkedin: form.linkedin.trim() } : {}),
        ...(form.github.trim() ? { github: form.github.trim() } : {}),
      },
    };
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setFeedback(null);

    const payload = buildPayload();
    const schema = editorMode === "edit" ? UpdateMemberInputSchema : CreateMemberInputSchema;
    const validated = schema.safeParse(payload);
    if (!validated.success) {
      const firstIssue = validated.error.issues[0];
      setFormError(firstIssue?.message ?? "Vui lòng kiểm tra lại thông tin nhập.");
      return;
    }

    setSubmitting(true);
    try {
      if (editorMode === "edit" && editingId) {
        const updated = await updateMember(editingId, validated.data, adminKey);
        setMembers((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
        setFeedback({ type: "success", text: `Đã cập nhật hồ sơ "${updated.name}".` });
      } else {
        const created = await createMember(CreateMemberInputSchema.parse(payload), adminKey);
        setMembers((prev) => [...prev, created]);
        setFeedback({ type: "success", text: `Đã thêm thành viên "${created.name}".` });
      }
      setEditorMode("closed");
      setEditingId(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Thao tác thất bại.");
    } finally {
      setSubmitting(false);
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    setFeedback(null);
    try {
      await deleteMember(pendingDelete.id, adminKey);
      setMembers((prev) => prev.filter((m) => m.id !== pendingDelete.id));
      setFeedback({ type: "success", text: `Đã xóa thành viên "${pendingDelete.name}".` });
      setPendingDelete(null);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Không thể xóa thành viên.",
      });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Header Row */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0b1c30] shadow-2xs transition hover:border-blue-300 hover:text-[#1d4ed8]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Về trang chủ</span>
            </Link>
            <span className="font-mono text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              [ ADMIN CONSOLE // CORE PERSISTENCE ]
            </span>
          </div>

          <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#0b1c30] sm:text-4xl">
            Admin CMS — Quản lý thành viên
          </h1>
          <p className="mt-1.5 text-sm text-[#434655] sm:text-base">
            Quản lý thông tin các trụ cột kỹ thuật studio. Dữ liệu đồng bộ và lưu bền vững trực
            tiếp vào SQLite.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <label htmlFor="admin-key-input" className="sr-only">
              Mã quản trị (tùy chọn)
            </label>
            <KeyRound
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="admin-key-input"
              type="password"
              value={adminKey}
              onChange={(e) => setAdminKey(e.target.value)}
              placeholder="Admin key (nếu bật)"
              className="w-48 rounded-xl border border-slate-200 bg-white py-2.5 pr-3 pl-9 font-mono text-xs text-[#0b1c30] placeholder:text-slate-400 focus:border-[#1d4ed8] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1d4ed8] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#0037b0]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Thêm thành viên</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-mono font-semibold uppercase">Tổng số thành viên</span>
            <Users className="h-4 w-4 text-[#1d4ed8]" aria-hidden="true" />
          </div>
          <div className="mt-2 font-display text-2xl font-extrabold text-[#0b1c30]">
            {String(members.length).padStart(2, "0")}{" "}
            <span className="text-sm font-medium text-slate-500">hồ sơ</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-mono font-semibold uppercase">Cơ cấu chuyên môn</span>
            <Layers className="h-4 w-4 text-indigo-600" aria-hidden="true" />
          </div>
          <div className="mt-2 font-display text-2xl font-extrabold text-[#0b1c30]">
            {activeRolesCount}/4{" "}
            <span className="font-mono text-xs font-medium text-slate-500">PM · BA · FE · BE</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-mono font-semibold uppercase">Lưu trữ dữ liệu</span>
            <Database className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          </div>
          <div className="mt-2 font-display text-xl font-extrabold text-[#0b1c30]">
            SQLite Engine{" "}
            <span className="ml-1 rounded bg-emerald-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-700">
              WAL Mode
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-mono font-semibold uppercase">Email liên hệ mặc định</span>
            <Mail className="h-4 w-4 text-amber-600" aria-hidden="true" />
          </div>
          <div className="mt-2.5 truncate font-mono text-xs font-bold text-[#0b1c30]">
            {TEAM_CONTACT_EMAIL}
          </div>
        </div>
      </div>

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`mt-6 flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-medium ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-rose-200 bg-rose-50 text-rose-900"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            aria-label="Đóng thông báo"
            onClick={() => setFeedback(null)}
            className="rounded-lg p-1 hover:bg-black/5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Editor Panel */}
      {editorMode !== "closed" && (
        <section
          aria-label={editorMode === "edit" ? "Chỉnh sửa thành viên" : "Thêm thành viên mới"}
          className="mt-6 rounded-3xl border border-blue-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <span className="font-mono text-[10px] font-semibold tracking-wider text-[#1d4ed8] uppercase">
                Studio Profile Schema
              </span>
              <h2 className="mt-0.5 font-display text-lg font-bold text-[#0b1c30]">
                {editorMode === "edit" ? "Chỉnh sửa hồ sơ thành viên" : "Thêm thành viên mới"}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setEditorMode("closed")}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {formError && (
            <div
              role="alert"
              className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="member-name" className="block font-mono text-xs font-semibold text-slate-600 uppercase">
                Họ và tên *
              </label>
              <input
                id="member-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Ví dụ: Nguyễn Văn A"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#f8f9ff] px-3.5 py-2.5 text-sm text-[#0b1c30] focus:border-[#1d4ed8] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="member-role" className="block font-mono text-xs font-semibold text-slate-600 uppercase">
                Vai trò *
              </label>
              <select
                id="member-role"
                value={form.role}
                onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as Role }))}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#f8f9ff] px-3.5 py-2.5 text-sm text-[#0b1c30] focus:border-[#1d4ed8] focus:bg-white focus:outline-none"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="member-email" className="block font-mono text-xs font-semibold text-slate-600 uppercase">
                Email liên hệ *
              </label>
              <input
                id="member-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#f8f9ff] px-3.5 py-2.5 font-mono text-sm text-[#0b1c30] focus:border-[#1d4ed8] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="member-avatar" className="block font-mono text-xs font-semibold text-slate-600 uppercase">
                Avatar URL *
              </label>
              <input
                id="member-avatar"
                type="text"
                value={form.avatarUrl}
                onChange={(e) => setForm((f) => ({ ...f, avatarUrl: e.target.value }))}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#f8f9ff] px-3.5 py-2.5 font-mono text-sm text-[#0b1c30] focus:border-[#1d4ed8] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="member-bio" className="block font-mono text-xs font-semibold text-slate-600 uppercase">
                Giới thiệu ngắn * (tối thiểu 10 ký tự)
              </label>
              <textarea
                id="member-bio"
                rows={2}
                value={form.bio}
                onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
                placeholder="Mô tả ngắn vai trò và thế mạnh chuyên môn..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#f8f9ff] px-3.5 py-2.5 text-sm text-[#0b1c30] focus:border-[#1d4ed8] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="member-skills" className="block font-mono text-xs font-semibold text-slate-600 uppercase">
                Kỹ năng * (phân cách bởi dấu phẩy)
              </label>
              <input
                id="member-skills"
                type="text"
                value={form.skillsText}
                onChange={(e) => setForm((f) => ({ ...f, skillsText: e.target.value }))}
                placeholder="React, TypeScript, Tailwind CSS"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#f8f9ff] px-3.5 py-2.5 text-sm text-[#0b1c30] focus:border-[#1d4ed8] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="member-exp" className="block font-mono text-xs font-semibold text-slate-600 uppercase">
                Kinh nghiệm * (mỗi dòng 1 ý)
              </label>
              <textarea
                id="member-exp"
                rows={2}
                value={form.experienceText}
                onChange={(e) => setForm((f) => ({ ...f, experienceText: e.target.value }))}
                placeholder="3+ năm phát triển ứng dụng web..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#f8f9ff] px-3.5 py-2.5 text-sm text-[#0b1c30] focus:border-[#1d4ed8] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="member-linkedin" className="block font-mono text-xs font-semibold text-slate-600 uppercase">
                LinkedIn URL (tùy chọn)
              </label>
              <input
                id="member-linkedin"
                type="url"
                value={form.linkedin}
                onChange={(e) => setForm((f) => ({ ...f, linkedin: e.target.value }))}
                placeholder="https://linkedin.com/in/..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#f8f9ff] px-3.5 py-2.5 text-sm text-[#0b1c30] focus:border-[#1d4ed8] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="member-github" className="block font-mono text-xs font-semibold text-slate-600 uppercase">
                GitHub URL (tùy chọn)
              </label>
              <input
                id="member-github"
                type="url"
                value={form.github}
                onChange={(e) => setForm((f) => ({ ...f, github: e.target.value }))}
                placeholder="https://github.com/..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#f8f9ff] px-3.5 py-2.5 text-sm text-[#0b1c30] focus:border-[#1d4ed8] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200/80 bg-[#f8f9ff] p-4 sm:col-span-2 sm:grid-cols-3">
              <div className="font-mono text-[11px] font-bold tracking-wider text-slate-500 uppercase sm:col-span-3">
                Dự án tiêu biểu (tùy chọn)
              </div>
              <input
                aria-label="Tên dự án tiêu biểu"
                type="text"
                value={form.projectTitle}
                onChange={(e) => setForm((f) => ({ ...f, projectTitle: e.target.value }))}
                placeholder="Tên dự án"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
              <input
                aria-label="Vai trò trong dự án"
                type="text"
                value={form.projectRole}
                onChange={(e) => setForm((f) => ({ ...f, projectRole: e.target.value }))}
                placeholder="Vai trò (vd: Lead FE)"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
              <input
                aria-label="Tóm tắt dự án"
                type="text"
                value={form.projectSummary}
                onChange={(e) => setForm((f) => ({ ...f, projectSummary: e.target.value }))}
                placeholder="Kết quả / mô tả ngắn"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div className="flex flex-wrap justify-end gap-3 pt-2 sm:col-span-2">
              <button
                type="button"
                onClick={() => setEditorMode("closed")}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#0b1c30] hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-[#1d4ed8] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#0037b0] disabled:opacity-60"
              >
                {submitting
                  ? "Đang lưu..."
                  : editorMode === "edit"
                    ? "Cập nhật thành viên"
                    : "Lưu thành viên"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Delete Confirmation */}
      {pendingDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Xác nhận xóa thành viên"
          className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-5 sm:flex-row sm:items-center"
        >
          <div className="text-sm text-rose-900">
            Bạn có chắc muốn xóa thành viên <strong>{pendingDelete.name}</strong> (
            <code>{pendingDelete.id}</code>)? Hành động này cập nhật trực tiếp vào SQLite.
          </div>
          <div className="flex shrink-0 gap-2.5">
            <button
              type="button"
              onClick={() => setPendingDelete(null)}
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-[#0b1c30] hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={() => void confirmDelete()}
              className="rounded-xl bg-rose-700 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-800 disabled:opacity-60"
            >
              {deleting ? "Đang xóa..." : "Xác nhận xóa"}
            </button>
          </div>
        </div>
      )}

      {/* Members Table */}
      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#0b1c30]">
            Danh sách nhân sự studio ({members.length} thành viên)
          </h2>
          <span className="hidden font-mono text-xs text-slate-500 sm:inline">
            SQLite Driver: active_sync
          </span>
        </div>

        {loading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Đang tải danh sách thành viên...
          </div>
        )}

        {!loading && loadError && (
          <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
            <p className="text-sm font-medium text-rose-800">{loadError}</p>
            <button
              type="button"
              onClick={() => void load()}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-rose-700 px-4 py-2 text-sm font-semibold text-white"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Thử lại</span>
            </button>
          </div>
        )}

        {!loading && !loadError && members.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
            Chưa có thành viên nào trong cơ sở dữ liệu. Hãy nhấn <strong>Thêm thành viên</strong>.
          </div>
        )}

        {!loading && !loadError && members.length > 0 && (
          <div className="overflow-hidden rounded-3xl border border-slate-200/85 bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead className="border-b border-slate-200 bg-[#f8f9ff] font-mono text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3.5">ID</th>
                    <th className="px-4 py-3.5">Thành viên</th>
                    <th className="px-4 py-3.5">Vai trò</th>
                    <th className="px-4 py-3.5">Kỹ năng tiêu biểu</th>
                    <th className="px-5 py-3.5 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {members.map((member, idx) => (
                    <tr key={member.id} className="transition hover:bg-[#f8f9ff]">
                      <td className="px-5 py-4 font-mono text-xs text-slate-400">
                        #{String(idx + 1).padStart(2, "0")}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <MemberAvatar
                            src={member.avatarUrl}
                            name={member.name}
                            role={member.role}
                            sizeClass="h-10 w-10 text-xs"
                          />
                          <div className="min-w-0">
                            <Link
                              href={`/members/${member.id}`}
                              className="font-display font-bold text-[#0b1c30] hover:text-[#1d4ed8] hover:underline"
                            >
                              {member.name}
                            </Link>
                            <div className="truncate font-mono text-xs text-slate-500">
                              {member.contacts.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <RoleBadge role={member.role} compact />
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          {member.skills.slice(0, 3).map((s) => (
                            <span
                              key={s}
                              className="rounded-md bg-[#eff4ff] px-2 py-0.5 font-mono text-xs text-[#0b1c30]"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            aria-label={`Sửa ${member.name}`}
                            onClick={() => openEdit(member)}
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0b1c30] transition hover:border-blue-300 hover:text-[#1d4ed8]"
                          >
                            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Sửa</span>
                          </button>
                          <button
                            type="button"
                            aria-label={`Xóa ${member.name}`}
                            onClick={() => setPendingDelete(member)}
                            className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Xóa</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
