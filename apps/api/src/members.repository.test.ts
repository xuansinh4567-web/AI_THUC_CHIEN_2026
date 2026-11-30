import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ROLES, SEED_MEMBERS, TEAM_CONTACT_EMAIL } from "@team-web/contract";
import { openDatabase } from "./db.js";
import { MembersRepository } from "./members.repository.js";
import type { DatabaseSync } from "node:sqlite";

describe("MembersRepository (SQLite)", () => {
  let db: DatabaseSync;
  let repo: MembersRepository;

  beforeEach(() => {
    db = openDatabase(":memory:");
    repo = new MembersRepository(db);
  });

  afterEach(() => {
    db.close();
  });

  it("seeds 4 members (PM, BA, FE, BE) idempotently when database is empty", () => {
    const first = repo.seedIfEmpty();
    expect(first).toEqual({ seeded: true, count: 4 });

    const second = repo.seedIfEmpty();
    expect(second).toEqual({ seeded: false, count: 4 });

    const all = repo.list();
    expect(all).toHaveLength(SEED_MEMBERS.length);
    expect(new Set(all.map((m) => m.role))).toEqual(new Set(ROLES));
    expect(all.every((m) => m.contacts.email === TEAM_CONTACT_EMAIL)).toBe(true);
  });

  it("filters members by role", () => {
    repo.seedIfEmpty();
    const feOnly = repo.list("FE");
    expect(feOnly).toHaveLength(1);
    expect(feOnly[0]?.role).toBe("FE");
  });

  it("creates, updates, fetches, and deletes a member", () => {
    repo.seedIfEmpty();

    const created = repo.create({
      name: "Phạm Bảo An",
      role: "BE",
      avatarUrl: "/avatars/bao-an.png",
      bio: "Backend engineer chuyên Node.js và hệ thống phân tán.",
      skills: ["Node.js", "SQLite"],
      experience: ["3 năm phát triển REST API"],
      featuredProjects: [
        {
          title: "Gateway API",
          summary: "Xử lý 10k req/s ổn định",
          roleInProject: "Backend Dev",
        },
      ],
      contacts: {
        email: TEAM_CONTACT_EMAIL,
        github: "https://github.com/xuansinh4567-web",
      },
    });

    expect(created.id).toBe("be-pham-bao-an");
    expect(repo.getById(created.id)?.name).toBe("Phạm Bảo An");

    expect(() =>
      repo.create({
        id: created.id,
        name: "Duplicate",
        role: "BE",
        avatarUrl: "/a.png",
        bio: "Duplicate bio long enough",
        skills: ["Node.js"],
        experience: ["1 năm"],
        featuredProjects: [],
        contacts: { email: TEAM_CONTACT_EMAIL },
      }),
    ).toThrow(/already exists/i);

    const updated = repo.update(created.id, {
      bio: "Backend engineer nâng cấp lên Senior với hệ thống hiệu năng cao.",
      skills: ["Node.js", "SQLite", "Docker"],
    });
    expect(updated?.skills).toContain("Docker");

    const deleted = repo.delete(created.id);
    expect(deleted).toBe(true);
    expect(repo.getById(created.id)).toBeNull();
    expect(repo.delete(created.id)).toBe(false);
  });
});
