import { MemberSchema, TEAM_CONTACT_EMAIL, type Member } from "./member.js";

const SEED_TIMESTAMP = "2026-11-30T00:00:00.000Z";

const RAW_SEED_MEMBERS: Member[] = [
  {
    id: "pm-minh-anh",
    name: "Nguyễn Minh Anh",
    role: "PM",
    avatarUrl: "https://api.dicebear.com/9.x/initials/svg?seed=MA&backgroundColor=2563eb",
    bio: "Product & Project Manager điều phối lộ trình MVP, quản trị rủi ro và giữ nhịp giao hàng theo từng Sprint.",
    skills: ["Product Roadmap", "Agile / Scrum", "Stakeholder Alignment", "Risk Management"],
    experience: [
      "4+ năm điều phối các dự án Web & SaaS theo chu kỳ tuần (Weekly Sprint).",
      "Phụ trách chốt phạm vi MVP, chỉ số đo lường thành công và kiểm soát WIP giới hạn trên GitHub Projects.",
    ],
    featuredProjects: [
      {
        title: "Cổng dịch vụ khách hàng B2B",
        summary: "Rút ngắn thời gian onboarding đối tác từ 5 ngày xuống 1 ngày với luồng tự phục vụ.",
        roleInProject: "Product Manager",
      },
      {
        title: "Hệ thống quản lý lịch hẹn nội bộ",
        summary: "Triển khai MVP trong 2 tuần cho 120 nhân sự sử dụng hàng ngày.",
        roleInProject: "Project Manager",
      },
    ],
    contacts: {
      email: TEAM_CONTACT_EMAIL,
      linkedin: "https://linkedin.com/in/team-pm-minh-anh",
      github: "https://github.com/xuansinh4567-web",
    },
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: "ba-thao-vy",
    name: "Trần Thảo Vy",
    role: "BA",
    avatarUrl: "https://api.dicebear.com/9.x/initials/svg?seed=TV&backgroundColor=7c3aed",
    bio: "Business Analyst chuyển hóa bài toán nghiệp vụ thành User Story, Acceptance Criteria đo lường được và luồng dữ liệu rõ ràng.",
    skills: ["Requirement Elicitation", "PRD / FRD", "Acceptance Criteria", "User Flow"],
    experience: [
      "3+ năm làm việc trực tiếp với Stakeholder để làm rõ quy trình nghiệp vụ và ngoại lệ biên.",
      "Chuẩn hóa bộ tiêu chí chấp nhận (AC) gắn trực tiếp với ca kiểm thử tự động của QA.",
    ],
    featuredProjects: [
      {
        title: "Nền tảng đặt phòng họp thông minh",
        summary: "Thiết kế ma trận xung đột lịch và 9 AC chuẩn hóa giúp giảm 80% lỗi đặt trùng.",
        roleInProject: "Lead Business Analyst",
      },
    ],
    contacts: {
      email: TEAM_CONTACT_EMAIL,
      linkedin: "https://linkedin.com/in/team-ba-thao-vy",
      github: "https://github.com/xuansinh4567-web",
    },
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: "fe-hoang-nam",
    name: "Lê Hoàng Nam",
    role: "FE",
    avatarUrl: "https://api.dicebear.com/9.x/initials/svg?seed=HN&backgroundColor=059669",
    bio: "Frontend Engineer chuyên React, Next.js, TypeScript và Tailwind CSS với trải nghiệm responsive sắc nét trên mọi màn hình.",
    skills: ["TypeScript", "Next.js", "React", "Tailwind CSS", "Playwright"],
    experience: [
      "3+ năm xây dựng giao diện web chuẩn accessibility, xử lý đầy đủ loading/empty/error states.",
      "Tối ưu hiệu năng hiển thị trên Mobile 375px và viết component tests bằng Testing Library.",
    ],
    featuredProjects: [
      {
        title: "Design System & UI Kit doanh nghiệp",
        summary: "Xây dựng 35+ component dùng chung chuẩn WCAG AA cho 4 sản phẩm web.",
        roleInProject: "Frontend Lead",
      },
    ],
    contacts: {
      email: TEAM_CONTACT_EMAIL,
      linkedin: "https://linkedin.com/in/team-fe-hoang-nam",
      github: "https://github.com/xuansinh4567-web",
    },
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: "be-xuan-sinh",
    name: "Mai Xuân Sinh",
    role: "BE",
    avatarUrl: "https://api.dicebear.com/9.x/initials/svg?seed=XS&backgroundColor=ea580c",
    bio: "Backend Engineer thiết kế API contract-first, kiểm chứng schema nghiêm ngặt và đảm bảo dữ liệu ổn định, dễ vận hành.",
    skills: ["Node.js", "TypeScript", "REST API", "SQLite", "Docker", "Zod"],
    experience: [
      "3+ năm xây dựng REST API, thiết kế cấu trúc dữ liệu bền vững và tự động hóa kiểm thử hợp đồng API.",
      "Phụ trách Admin CMS API, cơ chế seeding dữ liệu chuẩn và đóng gói Docker cho môi trường chạy thật.",
    ],
    featuredProjects: [
      {
        title: "Team Profile & Admin CMS Service",
        summary: "Thiết kế API contract dùng chung TypeScript/Zod kèm SQLite seeding tự động.",
        roleInProject: "Backend Engineer",
      },
    ],
    contacts: {
      email: TEAM_CONTACT_EMAIL,
      linkedin: "https://linkedin.com/in/team-be-xuan-sinh",
      github: "https://github.com/xuansinh4567-web",
    },
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
];

export const SEED_MEMBERS: readonly Member[] = RAW_SEED_MEMBERS.map((member) =>
  MemberSchema.parse(member),
);
