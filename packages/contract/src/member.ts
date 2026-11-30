import { z } from "zod";

export const TEAM_CONTACT_EMAIL = "xuansinh4567@gmail.com";

export const ROLES = ["PM", "BA", "FE", "BE"] as const;
export const RoleSchema = z.enum(ROLES);
export type Role = z.infer<typeof RoleSchema>;

export const RoleFilterSchema = z.enum(["ALL", ...ROLES]);
export type RoleFilter = z.infer<typeof RoleFilterSchema>;

export const FeaturedProjectSchema = z.object({
  title: z.string().trim().min(1, "Tên dự án không được để trống"),
  summary: z.string().trim().min(1, "Mô tả dự án không được để trống"),
  roleInProject: z.string().trim().min(1, "Vai trò trong dự án không được để trống"),
});
export type FeaturedProject = z.infer<typeof FeaturedProjectSchema>;

export const ContactLinksSchema = z.object({
  email: z.string().trim().email("Email liên hệ không hợp lệ"),
  linkedin: z.string().trim().url("URL LinkedIn không hợp lệ").optional(),
  github: z.string().trim().url("URL GitHub không hợp lệ").optional(),
});
export type ContactLinks = z.infer<typeof ContactLinksSchema>;

export const MemberIdSchema = z
  .string()
  .trim()
  .min(2)
  .max(80)
  .regex(/^[a-z0-9-]+$/, "ID chỉ gồm chữ thường, số và dấu gạch ngang");

export const MemberSchema = z.object({
  id: MemberIdSchema,
  name: z.string().trim().min(2, "Họ tên tối thiểu 2 ký tự"),
  role: RoleSchema,
  avatarUrl: z
    .string()
    .trim()
    .min(1, "Ảnh đại diện không được để trống")
    .refine(
      (val) => val.startsWith("/") || val.startsWith("http://") || val.startsWith("https://"),
      "avatarUrl phải là đường dẫn tương đối (/) hoặc URL http(s)",
    ),
  bio: z.string().trim().min(10, "Giới thiệu ngắn tối thiểu 10 ký tự"),
  skills: z.array(z.string().trim().min(1)).min(1, "Cần ít nhất 1 kỹ năng"),
  experience: z.array(z.string().trim().min(1)).min(1, "Cần ít nhất 1 mục kinh nghiệm"),
  featuredProjects: z.array(FeaturedProjectSchema).default([]),
  contacts: ContactLinksSchema,
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});
export type Member = z.infer<typeof MemberSchema>;

export const CreateMemberInputSchema = z.object({
  id: MemberIdSchema.optional(),
  name: MemberSchema.shape.name,
  role: RoleSchema,
  avatarUrl: MemberSchema.shape.avatarUrl,
  bio: MemberSchema.shape.bio,
  skills: MemberSchema.shape.skills,
  experience: MemberSchema.shape.experience,
  featuredProjects: z.array(FeaturedProjectSchema).default([]),
  contacts: ContactLinksSchema,
});
export type CreateMemberInput = z.infer<typeof CreateMemberInputSchema>;

export const UpdateMemberInputSchema = CreateMemberInputSchema.omit({ id: true }).partial().refine(
  (obj) => Object.keys(obj).length > 0,
  "Cần ít nhất 1 trường để cập nhật",
);
export type UpdateMemberInput = z.infer<typeof UpdateMemberInputSchema>;

export const MembersListResponseSchema = z.object({
  items: z.array(MemberSchema),
  total: z.number().int().nonnegative(),
});
export type MembersListResponse = z.infer<typeof MembersListResponseSchema>;

export const MemberDetailResponseSchema = z.object({
  item: MemberSchema,
});
export type MemberDetailResponse = z.infer<typeof MemberDetailResponseSchema>;

export const DeleteMemberResponseSchema = z.object({
  deleted: z.literal(true),
  id: MemberIdSchema,
});
export type DeleteMemberResponse = z.infer<typeof DeleteMemberResponseSchema>;

export const HealthResponseSchema = z.object({
  status: z.literal("ok"),
  memberCount: z.number().int().nonnegative(),
});
export type HealthResponse = z.infer<typeof HealthResponseSchema>;

export const ErrorResponseSchema = z.object({
  error: z.string(),
  details: z.unknown().optional(),
});
export type ErrorResponse = z.infer<typeof ErrorResponseSchema>;

export function toMemberSlug(name: string, role: Role): string {
  const ascii = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${role.toLowerCase()}-${ascii || "member"}`;
}
