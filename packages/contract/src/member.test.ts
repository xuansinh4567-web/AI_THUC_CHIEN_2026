import { describe, expect, it } from "vitest";
import {
  CreateMemberInputSchema,
  MemberSchema,
  ROLES,
  SEED_MEMBERS,
  TEAM_CONTACT_EMAIL,
  UpdateMemberInputSchema,
  toMemberSlug,
} from "./index.js";

describe("Member contract & seed data", () => {
  it("SEED_MEMBERS covers all 4 roles (PM, BA, FE, BE) with valid schema and contact email", () => {
    expect(SEED_MEMBERS).toHaveLength(4);
    const roles = SEED_MEMBERS.map((m) => m.role);
    expect(new Set(roles)).toEqual(new Set(ROLES));

    for (const member of SEED_MEMBERS) {
      expect(() => MemberSchema.parse(member)).not.toThrow();
      expect(member.contacts.email).toBe(TEAM_CONTACT_EMAIL);
    }
  });

  it("rejects invalid role and invalid contact email", () => {
    const parsed = CreateMemberInputSchema.safeParse({
      name: "Test User",
      role: "QA",
      avatarUrl: "/avatar.png",
      bio: "Bio đủ dài trên 10 ký tự",
      skills: ["Testing"],
      experience: ["2 năm"],
      contacts: { email: "not-an-email" },
    });
    expect(parsed.success).toBe(false);
  });

  it("rejects empty update payload", () => {
    const parsed = UpdateMemberInputSchema.safeParse({});
    expect(parsed.success).toBe(false);
  });

  it("generates ASCII URL-safe slug from Vietnamese name and role", () => {
    expect(toMemberSlug("Nguyễn Đắc Minh", "FE")).toBe("fe-nguyen-dac-minh");
  });
});
