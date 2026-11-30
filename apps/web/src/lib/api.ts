import {
  CreateMemberInputSchema,
  DeleteMemberResponseSchema,
  ErrorResponseSchema,
  MemberDetailResponseSchema,
  MembersListResponseSchema,
  UpdateMemberInputSchema,
  type CreateMemberInput,
  type DeleteMemberResponse,
  type Member,
  type RoleFilter,
  type UpdateMemberInput,
} from "@team-web/contract";

function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  return configured ? configured.replace(/\/+$/, "") : "";
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function parseError(res: Response): Promise<ApiError> {
  try {
    const raw: unknown = await res.json();
    const parsed = ErrorResponseSchema.safeParse(raw);
    if (parsed.success) {
      return new ApiError(parsed.data.error, res.status, parsed.data.details);
    }
  } catch {
    // ignore non-JSON error body
  }
  return new ApiError(`Lỗi máy chủ (${res.status})`, res.status);
}

export async function fetchMembers(role: RoleFilter = "ALL"): Promise<Member[]> {
  const base = getApiBaseUrl();
  const query = role === "ALL" ? "" : `?role=${encodeURIComponent(role)}`;
  const res = await fetch(`${base}/api/members${query}`, {
    cache: "no-store",
  });
  if (!res.ok) {
    throw await parseError(res);
  }
  const raw: unknown = await res.json();
  const parsed = MembersListResponseSchema.parse(raw);
  return parsed.items;
}

export async function fetchMemberById(id: string): Promise<Member | null> {
  const base = getApiBaseUrl();
  const res = await fetch(`${base}/api/members/${encodeURIComponent(id)}`, {
    cache: "no-store",
  });
  if (res.status === 404) {
    return null;
  }
  if (!res.ok) {
    throw await parseError(res);
  }
  const raw: unknown = await res.json();
  return MemberDetailResponseSchema.parse(raw).item;
}

export async function createMember(
  input: CreateMemberInput,
  adminKey?: string,
): Promise<Member> {
  const payload = CreateMemberInputSchema.parse(input);
  const base = getApiBaseUrl();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (adminKey?.trim()) {
    headers["x-admin-key"] = adminKey.trim();
  }
  const res = await fetch(`${base}/api/members`, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw await parseError(res);
  }
  const raw: unknown = await res.json();
  return MemberDetailResponseSchema.parse(raw).item;
}

export async function updateMember(
  id: string,
  input: UpdateMemberInput,
  adminKey?: string,
): Promise<Member> {
  const payload = UpdateMemberInputSchema.parse(input);
  const base = getApiBaseUrl();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (adminKey?.trim()) {
    headers["x-admin-key"] = adminKey.trim();
  }
  const res = await fetch(`${base}/api/members/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers,
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw await parseError(res);
  }
  const raw: unknown = await res.json();
  return MemberDetailResponseSchema.parse(raw).item;
}

export async function deleteMember(
  id: string,
  adminKey?: string,
): Promise<DeleteMemberResponse> {
  const base = getApiBaseUrl();
  const headers: Record<string, string> = {};
  if (adminKey?.trim()) {
    headers["x-admin-key"] = adminKey.trim();
  }
  const res = await fetch(`${base}/api/members/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers,
  });
  if (!res.ok) {
    throw await parseError(res);
  }
  const raw: unknown = await res.json();
  return DeleteMemberResponseSchema.parse(raw);
}
