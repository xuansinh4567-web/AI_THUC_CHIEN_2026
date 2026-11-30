import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import type { DatabaseSync } from "node:sqlite";
import {
  DeleteMemberResponseSchema,
  ErrorResponseSchema,
  HealthResponseSchema,
  MemberDetailResponseSchema,
  MembersListResponseSchema,
  TEAM_CONTACT_EMAIL,
} from "@team-web/contract";
import { openDatabase } from "./db.js";
import { MembersRepository } from "./members.repository.js";
import { createApiServer } from "./app.js";

describe("Members HTTP API", () => {
  let db: DatabaseSync;
  let server: Server;
  let baseUrl: string;

  beforeEach(async () => {
    db = openDatabase(":memory:");
    const repo = new MembersRepository(db);
    repo.seedIfEmpty();
    server = createApiServer({ repository: repo });
    await new Promise<void>((resolve) => {
      server.listen(0, "127.0.0.1", () => resolve());
    });
    const addr = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  afterEach(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
    db.close();
  });

  it("GET /api/health returns 200 with memberCount", async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    expect(res.status).toBe(200);
    const body = HealthResponseSchema.parse(await res.json());
    expect(body).toEqual({ status: "ok", memberCount: 4 });
  });

  it("GET /api/members supports ALL and role filter, and rejects invalid role with 400", async () => {
    const allRes = await fetch(`${baseUrl}/api/members?role=ALL`);
    expect(allRes.status).toBe(200);
    const allBody = MembersListResponseSchema.parse(await allRes.json());
    expect(allBody.total).toBe(4);
    expect(allBody.items).toHaveLength(4);

    const pmRes = await fetch(`${baseUrl}/api/members?role=PM`);
    expect(pmRes.status).toBe(200);
    const pmBody = MembersListResponseSchema.parse(await pmRes.json());
    expect(pmBody.total).toBe(1);
    expect(pmBody.items[0]?.role).toBe("PM");

    const badRes = await fetch(`${baseUrl}/api/members?role=INVALID`);
    expect(badRes.status).toBe(400);
    ErrorResponseSchema.parse(await badRes.json());
  });

  it("GET /api/members/:id returns 200 for existing member and 404 for unknown id", async () => {
    const okRes = await fetch(`${baseUrl}/api/members/pm-minh-anh`);
    expect(okRes.status).toBe(200);
    const okBody = MemberDetailResponseSchema.parse(await okRes.json());
    expect(okBody.item.id).toBe("pm-minh-anh");

    const missingRes = await fetch(`${baseUrl}/api/members/does-not-exist`);
    expect(missingRes.status).toBe(404);
    ErrorResponseSchema.parse(await missingRes.json());
  });

  it("supports POST (201/409/400), PUT (200/404), and DELETE (200/404) validated via Zod", async () => {
    const payload = {
      id: "fe-test-user",
      name: "Đỗ Test User",
      role: "FE",
      avatarUrl: "/avatars/test.png",
      bio: "Frontend engineer thử nghiệm đầy đủ luồng CRUD.",
      skills: ["React", "TypeScript"],
      experience: ["2 năm xây dựng ứng dụng web"],
      featuredProjects: [
        {
          title: "Team Portal",
          summary: "Trang giới thiệu nhóm",
          roleInProject: "Frontend",
        },
      ],
      contacts: {
        email: TEAM_CONTACT_EMAIL,
      },
    };

    const createRes = await fetch(`${baseUrl}/api/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    expect(createRes.status).toBe(201);
    const created = MemberDetailResponseSchema.parse(await createRes.json());
    expect(created.item.id).toBe("fe-test-user");

    const dupRes = await fetch(`${baseUrl}/api/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    expect(dupRes.status).toBe(409);

    const invalidRes = await fetch(`${baseUrl}/api/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "A" }),
    });
    expect(invalidRes.status).toBe(400);

    const putRes = await fetch(`${baseUrl}/api/members/fe-test-user`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Đỗ Test Updated" }),
    });
    expect(putRes.status).toBe(200);
    const updated = MemberDetailResponseSchema.parse(await putRes.json());
    expect(updated.item.name).toBe("Đỗ Test Updated");

    const put404 = await fetch(`${baseUrl}/api/members/unknown-id`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Nobody" }),
    });
    expect(put404.status).toBe(404);

    const delRes = await fetch(`${baseUrl}/api/members/fe-test-user`, {
      method: "DELETE",
    });
    expect(delRes.status).toBe(200);
    const delBody = DeleteMemberResponseSchema.parse(await delRes.json());
    expect(delBody).toEqual({ deleted: true, id: "fe-test-user" });

    const del404 = await fetch(`${baseUrl}/api/members/fe-test-user`, {
      method: "DELETE",
    });
    expect(del404.status).toBe(404);
  });

  it("enforces optional ADMIN_PASSCODE header when configured", async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
    const repo = new MembersRepository(db);
    server = createApiServer({ repository: repo, adminPasscode: "secret-123" });
    await new Promise<void>((resolve) => {
      server.listen(0, "127.0.0.1", () => resolve());
    });
    const addr = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}`;

    const unauthRes = await fetch(`${baseUrl}/api/members/pm-minh-anh`, {
      method: "DELETE",
    });
    expect(unauthRes.status).toBe(401);

    const authRes = await fetch(`${baseUrl}/api/members/pm-minh-anh`, {
      method: "DELETE",
      headers: { "x-admin-key": "secret-123" },
    });
    expect(authRes.status).toBe(200);
  });
});
