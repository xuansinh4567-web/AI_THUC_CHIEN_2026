import http, { type IncomingMessage, type ServerResponse } from "node:http";
import {
  CreateMemberInputSchema,
  DeleteMemberResponseSchema,
  ErrorResponseSchema,
  HealthResponseSchema,
  MemberDetailResponseSchema,
  MemberIdSchema,
  MembersListResponseSchema,
  RoleFilterSchema,
  UpdateMemberInputSchema,
} from "@team-web/contract";
import { ConflictError, type MembersRepository } from "./members.repository.js";

export interface ApiServerOptions {
  repository: MembersRepository;
  adminPasscode?: string;
  corsOrigin?: string;
}

const MAX_BODY_BYTES = 1024 * 1024;

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

function sendError(res: ServerResponse, status: number, error: string, details?: unknown): void {
  const body = ErrorResponseSchema.parse(details === undefined ? { error } : { error, details });
  sendJson(res, status, body);
}

async function readJsonBody(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let total = 0;

  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > MAX_BODY_BYTES) {
      throw new PayloadTooLargeError("Request body exceeds 1MB limit");
    }
    chunks.push(buf);
  }

  const raw = Buffer.concat(chunks).toString("utf-8").trim();
  if (!raw) {
    return {};
  }
  return JSON.parse(raw) as unknown;
}

class PayloadTooLargeError extends Error {}

function isAuthorizedAdmin(req: IncomingMessage, passcode?: string): boolean {
  if (!passcode) {
    return true;
  }
  const header = req.headers["x-admin-key"];
  return typeof header === "string" && header === passcode;
}

export function createApiServer(options: ApiServerOptions): http.Server {
  const { repository, adminPasscode, corsOrigin = "*" } = options;

  return http.createServer(async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", corsOrigin);
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type,x-admin-key");

    if (req.method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }

    const method = req.method ?? "GET";
    const url = new URL(req.url ?? "/", "http://localhost");
    const pathname = url.pathname;

    try {
      if (method === "GET" && pathname === "/api/health") {
        const body = HealthResponseSchema.parse({
          status: "ok",
          memberCount: repository.count(),
        });
        sendJson(res, 200, body);
        return;
      }

      if (method === "GET" && pathname === "/api/members") {
        const rawRole = url.searchParams.get("role") ?? "ALL";
        const parsedRole = RoleFilterSchema.safeParse(rawRole);
        if (!parsedRole.success) {
          sendError(res, 400, "Tham số role không hợp lệ", parsedRole.error.flatten());
          return;
        }
        const items = repository.list(parsedRole.data === "ALL" ? undefined : parsedRole.data);
        const body = MembersListResponseSchema.parse({ items, total: items.length });
        sendJson(res, 200, body);
        return;
      }

      if (method === "POST" && pathname === "/api/members") {
        if (!isAuthorizedAdmin(req, adminPasscode)) {
          sendError(res, 401, "Thiếu hoặc sai mã quản trị (x-admin-key)");
          return;
        }
        const rawBody = await readJsonBody(req);
        const parsed = CreateMemberInputSchema.safeParse(rawBody);
        if (!parsed.success) {
          sendError(res, 400, "Dữ liệu thành viên không hợp lệ", parsed.error.flatten());
          return;
        }
        const item = repository.create(parsed.data);
        sendJson(res, 201, MemberDetailResponseSchema.parse({ item }));
        return;
      }

      const memberMatch = /^\/api\/members\/([^/]+)$/.exec(pathname);
      if (memberMatch) {
        const rawId = decodeURIComponent(memberMatch[1] ?? "");
        const parsedId = MemberIdSchema.safeParse(rawId);
        if (!parsedId.success) {
          sendError(res, 404, "Không tìm thấy thành viên");
          return;
        }
        const id = parsedId.data;

        if (method === "GET") {
          const item = repository.getById(id);
          if (!item) {
            sendError(res, 404, "Không tìm thấy thành viên");
            return;
          }
          sendJson(res, 200, MemberDetailResponseSchema.parse({ item }));
          return;
        }

        if (method === "PUT") {
          if (!isAuthorizedAdmin(req, adminPasscode)) {
            sendError(res, 401, "Thiếu hoặc sai mã quản trị (x-admin-key)");
            return;
          }
          const rawBody = await readJsonBody(req);
          const parsed = UpdateMemberInputSchema.safeParse(rawBody);
          if (!parsed.success) {
            sendError(res, 400, "Dữ liệu cập nhật không hợp lệ", parsed.error.flatten());
            return;
          }
          const item = repository.update(id, parsed.data);
          if (!item) {
            sendError(res, 404, "Không tìm thấy thành viên");
            return;
          }
          sendJson(res, 200, MemberDetailResponseSchema.parse({ item }));
          return;
        }

        if (method === "DELETE") {
          if (!isAuthorizedAdmin(req, adminPasscode)) {
            sendError(res, 401, "Thiếu hoặc sai mã quản trị (x-admin-key)");
            return;
          }
          const deleted = repository.delete(id);
          if (!deleted) {
            sendError(res, 404, "Không tìm thấy thành viên");
            return;
          }
          sendJson(res, 200, DeleteMemberResponseSchema.parse({ deleted: true, id }));
          return;
        }
      }

      sendError(res, 404, "Endpoint không tồn tại");
    } catch (err) {
      if (err instanceof ConflictError) {
        sendError(res, 409, err.message);
        return;
      }
      if (err instanceof PayloadTooLargeError) {
        sendError(res, 413, err.message);
        return;
      }
      if (err instanceof SyntaxError) {
        sendError(res, 400, "JSON body không hợp lệ");
        return;
      }
      console.error("[api] unhandled error:", err);
      sendError(res, 500, "Lỗi hệ thống nội bộ");
    }
  });
}
