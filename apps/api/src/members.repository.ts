import type { DatabaseSync } from "node:sqlite";
import {
  CreateMemberInputSchema,
  MemberSchema,
  SEED_MEMBERS,
  UpdateMemberInputSchema,
  toMemberSlug,
  type CreateMemberInput,
  type Member,
  type Role,
  type UpdateMemberInput,
} from "@team-web/contract";

interface MemberRow {
  id: string;
  name: string;
  role: string;
  avatar_url: string;
  bio: string;
  skills_json: string;
  experience_json: string;
  featured_projects_json: string;
  contacts_json: string;
  created_at: string;
  updated_at: string;
}

export class ConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConflictError";
  }
}

function rowToMember(row: MemberRow): Member {
  return MemberSchema.parse({
    id: row.id,
    name: row.name,
    role: row.role,
    avatarUrl: row.avatar_url,
    bio: row.bio,
    skills: JSON.parse(row.skills_json) as unknown,
    experience: JSON.parse(row.experience_json) as unknown,
    featuredProjects: JSON.parse(row.featured_projects_json) as unknown,
    contacts: JSON.parse(row.contacts_json) as unknown,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  });
}

export class MembersRepository {
  constructor(private readonly db: DatabaseSync) {}

  count(): number {
    const row = this.db.prepare("SELECT COUNT(*) AS cnt FROM members").get() as
      | { cnt: number }
      | undefined;
    return row?.cnt ?? 0;
  }

  seedIfEmpty(): { seeded: boolean; count: number } {
    const existing = this.count();
    if (existing > 0) {
      return { seeded: false, count: existing };
    }

    const insert = this.db.prepare(`
      INSERT INTO members (
        id, name, role, avatar_url, bio,
        skills_json, experience_json, featured_projects_json, contacts_json,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    this.db.exec("BEGIN;");
    try {
      for (const m of SEED_MEMBERS) {
        insert.run(
          m.id,
          m.name,
          m.role,
          m.avatarUrl,
          m.bio,
          JSON.stringify(m.skills),
          JSON.stringify(m.experience),
          JSON.stringify(m.featuredProjects),
          JSON.stringify(m.contacts),
          m.createdAt,
          m.updatedAt,
        );
      }
      this.db.exec("COMMIT;");
    } catch (err) {
      this.db.exec("ROLLBACK;");
      throw err;
    }

    return { seeded: true, count: SEED_MEMBERS.length };
  }

  list(role?: Role): Member[] {
    const rows = (
      role
        ? this.db
            .prepare("SELECT * FROM members WHERE role = ? ORDER BY created_at ASC, rowid ASC")
            .all(role)
        : this.db.prepare("SELECT * FROM members ORDER BY created_at ASC, rowid ASC").all()
    ) as unknown as MemberRow[];

    return rows.map(rowToMember);
  }

  getById(id: string): Member | null {
    const row = this.db
      .prepare("SELECT * FROM members WHERE id = ?")
      .get(id) as unknown as MemberRow | undefined;
    return row ? rowToMember(row) : null;
  }

  create(rawInput: CreateMemberInput): Member {
    const input = CreateMemberInputSchema.parse(rawInput);
    const id = input.id ?? toMemberSlug(input.name, input.role);

    if (this.getById(id)) {
      throw new ConflictError(`Member with id '${id}' already exists`);
    }

    const now = new Date().toISOString();
    const member = MemberSchema.parse({
      ...input,
      id,
      createdAt: now,
      updatedAt: now,
    });

    this.db
      .prepare(
        `
      INSERT INTO members (
        id, name, role, avatar_url, bio,
        skills_json, experience_json, featured_projects_json, contacts_json,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
      )
      .run(
        member.id,
        member.name,
        member.role,
        member.avatarUrl,
        member.bio,
        JSON.stringify(member.skills),
        JSON.stringify(member.experience),
        JSON.stringify(member.featuredProjects),
        JSON.stringify(member.contacts),
        member.createdAt,
        member.updatedAt,
      );

    return member;
  }

  update(id: string, rawInput: UpdateMemberInput): Member | null {
    const existing = this.getById(id);
    if (!existing) {
      return null;
    }

    const patch = UpdateMemberInputSchema.parse(rawInput);
    const updated = MemberSchema.parse({
      ...existing,
      ...patch,
      id: existing.id,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString(),
    });

    this.db
      .prepare(
        `
      UPDATE members SET
        name = ?,
        role = ?,
        avatar_url = ?,
        bio = ?,
        skills_json = ?,
        experience_json = ?,
        featured_projects_json = ?,
        contacts_json = ?,
        updated_at = ?
      WHERE id = ?
    `,
      )
      .run(
        updated.name,
        updated.role,
        updated.avatarUrl,
        updated.bio,
        JSON.stringify(updated.skills),
        JSON.stringify(updated.experience),
        JSON.stringify(updated.featuredProjects),
        JSON.stringify(updated.contacts),
        updated.updatedAt,
        id,
      );

    return updated;
  }

  delete(id: string): boolean {
    const result = this.db.prepare("DELETE FROM members WHERE id = ?").run(id);
    return Number(result.changes) > 0;
  }
}
