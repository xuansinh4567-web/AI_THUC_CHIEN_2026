"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Edit3,
  KeyRound,
  Plus,
  RefreshCw,
  Trash2,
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
        const created = await createMember(
          CreateMemberInputSchema.parse(payload),
          adminKey,
        );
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
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Về trang chủ</span>
          </Link>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Admin CMS — Quản lý thành viên
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Thêm, chỉnh sửa hoặc xóa hồ sơ thành viên; thay đổi đồng bộ ngay với SQLite và trang chủ.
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
              className="w-44 rounded-xl border border-slate-200 bg-white py-2.5 pr-3 pl-9 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-800"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Thêm thành viên</span>
          </button>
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

      {/* Editor Drawer / Form Panel */}
      {editorMode !== "closed" && (
        <section
          aria-label={editorMode === "edit" ? "Chỉnh sửa thành viên" : "Thêm thành viên mới"}
          className="mt-6 rounded-3xl border border-blue-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-slate-900">
              {editorMode === "edit" ? "Chỉnh sửa hồ sơ thành viên" : "Thêm thành viên mới"}
            </h2>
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
              <label htmlFor="member-name" className="block text-sm font-semibold text-slate-700">
                Họ và tên *
              </label>
              <input
                id="member-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Ví dụ: Nguyễn Văn A"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="member-role" className="block text-sm font-semibold text-slate-700">
                Vai trò *
              </label>
              <select
                id="member-role"
                value={form.role}
                onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as Role }))}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="member-email" className="block text-sm font-semibold text-slate-700">
                Email liên hệ *
              </label>
              <input
                id="member-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="member-avatar" className="block text-sm font-semibold text-slate-700">
                Avatar URL *
              </label>
              <input
                id="member-avatar"
                type="text"
                value={form.avatarUrl}
                onChange={(e) => setForm((f) => ({ ...f, avatarUrl: e.target.value }))}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="member-bio" className="block text-sm font-semibold text-slate-700">
                Giới thiệu ngắn * (tối thiểu 10 ký tự)
              </label>
              <textarea
                id="member-bio"
                rows={2}
                value={form.bio}
                onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
                placeholder="Mô tả ngắn vai trò và thế mạnh chuyên môn..."
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="member-skills" className="block text-sm font-semibold text-slate-700">
                Kỹ năng * (phân cách bởi dấu phẩy)
              </label>
              <input
                id="member-skills"
                type="text"
                value={form.skillsText}
                onChange={(e) => setForm((f) => ({ ...f, skillsText: e.target.value }))}
                placeholder="React, TypeScript, Tailwind CSS"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="member-exp" className="block text-sm font-semibold text-slate-700">
                Kinh nghiệm * (mỗi dòng 1 ý)
              </label>
              <textarea
                id="member-exp"
                rows={2}
                value={form.experienceText}
                onChange={(e) => setForm((f) => ({ ...f, experienceText: e.target.value }))}
                placeholder="3+ năm phát triển ứng dụng web..."
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="member-linkedin"
                className="block text-sm font-semibold text-slate-700"
              >
                LinkedIn URL (tùy chọn)
              </label>
              <input
                id="member-linkedin"
                type="url"
                value={form.linkedin}
                onChange={(e) => setForm((f) => ({ ...f, linkedin: e.target.value }))}
                placeholder="https://linkedin.com/in/..."
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="member-github" className="block text-sm font-semibold text-slate-700">
                GitHub URL (tùy chọn)
              </label>
              <input
                id="member-github"
                type="url"
                value={form.github}
                onChange={(e) => setForm((f) => ({ ...f, github: e.target.value }))}
                placeholder="https://github.com/..."
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-3">
              <div className="sm:col-span-3 text-xs font-bold tracking-wider text-slate-500 uppercase">
                Dự án tiêu biểu (tùy chọn)
              </div>
              <input
                aria-label="Tên dự án tiêu biểu"
                type="text"
                value={form.projectTitle}
                onChange={(e) => setForm((f) => ({ ...f, projectTitle: e.target.value }))}
                placeholder="Tên dự án"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              <input
                aria-label="Vai trò trong dự án"
                type="text"
                value={form.projectRole}
                onChange={(e) => setForm((f) => ({ ...f, projectRole: e.target.value }))}
                placeholder="Vai trò (vd: Lead FE)"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              <input
                aria-label="Tóm tắt dự án"
                type="text"
                value={form.projectSummary}
                onChange={(e) => setForm((f) => ({ ...f, projectSummary: e.target.value }))}
                placeholder="Kết quả / mô tả ngắn"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div className="flex flex-wrap justify-end gap-3 pt-2 sm:col-span-2">
              <button
                type="button"
                onClick={() => setEditorMode("closed")}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-800 disabled:opacity-60"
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
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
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

      {/* Members List */}
      <section className="mt-8">
        {loading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Đang tải danh sách thành viên...
          </div>
        )}

        {!loading && loadError && (
          <div
            role="alert"
            className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center"
          >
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
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-bold tracking-wider text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Thành viên</th>
                    <th className="px-4 py-3.5">Vai trò</th>
                    <th className="px-4 py-3.5">Kỹ năng</th>
                    <th className="px-5 py-3.5 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {members.map((member) => (
                    <tr key={member.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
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
                              className="font-bold text-slate-900 hover:text-blue-700 hover:underline"
                            >
                              {member.name}
                            </Link>
                            <div className="truncate text-xs text-slate-500">
                              {member.contacts.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <RoleBadge role={member.role} compact />
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-1">
                          {member.skills.slice(0, 3).map((s) => (
                            <span
                              key={s}
                              className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-700"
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
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700"
                          >
                            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Sửa</span>
                          </button>
                          <button
                            type="button"
                            aria-label={`Xóa ${member.name}`}
                            onClick={() => setPendingDelete(member)}
                            className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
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
