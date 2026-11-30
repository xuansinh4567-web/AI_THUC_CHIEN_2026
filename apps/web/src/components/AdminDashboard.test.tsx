import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SEED_MEMBERS, TEAM_CONTACT_EMAIL, type Member } from "@team-web/contract";
import { AdminDashboard } from "./AdminDashboard";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: {
    href: string;
    children: React.ReactNode;
    [key: string]: unknown;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

describe("AdminDashboard (#9 /admin CRUD)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("displays current members and validates required fields before submitting", async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ items: SEED_MEMBERS, total: SEED_MEMBERS.length }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    render(<AdminDashboard />);

    await waitFor(() => {
      expect(screen.getByText("Nguyễn Minh Anh")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: /thêm thành viên/i }));

    // Clear name and bio, submit to trigger validation error
    const nameInput = screen.getByLabelText(/họ và tên/i);
    await user.clear(nameInput);
    await user.click(screen.getByRole("button", { name: /lưu thành viên/i }));

    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("supports creating, updating, and deleting a member via API", async () => {
    const user = userEvent.setup();
    const createdMember: Member = {
      id: "fe-vu-gia-huy",
      name: "Vũ Gia Huy",
      role: "FE",
      avatarUrl: "https://api.dicebear.com/9.x/initials/svg?seed=GH",
      bio: "Frontend developer chuyên Next.js, Tailwind CSS và UI testing.",
      skills: ["Next.js", "Tailwind"],
      experience: ["2 năm xây dựng giao diện web"],
      featuredProjects: [],
      contacts: { email: TEAM_CONTACT_EMAIL },
      createdAt: "2026-11-30T00:00:00.000Z",
      updatedAt: "2026-11-30T00:00:00.000Z",
    };

    const updatedMember: Member = {
      ...createdMember,
      name: "Vũ Gia Huy Senior",
    };

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      // 1. initial list
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ items: SEED_MEMBERS, total: SEED_MEMBERS.length }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      )
      // 2. POST create
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ item: createdMember }), {
          status: 201,
          headers: { "Content-Type": "application/json" },
        }),
      )
      // 3. PUT update
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ item: updatedMember }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      )
      // 4. DELETE
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ deleted: true, id: createdMember.id }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      );

    render(<AdminDashboard />);

    await waitFor(() => {
      expect(screen.getByText("Nguyễn Minh Anh")).toBeInTheDocument();
    });

    // Create
    await user.click(screen.getByRole("button", { name: /thêm thành viên/i }));
    await user.type(screen.getByLabelText(/họ và tên/i), "Vũ Gia Huy");
    await user.selectOptions(screen.getByLabelText(/^vai trò \*/i), "FE");
    await user.type(
      screen.getByLabelText(/giới thiệu ngắn/i),
      "Frontend developer chuyên Next.js, Tailwind CSS và UI testing.",
    );
    await user.type(screen.getByLabelText(/kỹ năng/i), "Next.js, Tailwind");
    await user.type(screen.getByLabelText(/kinh nghiệm/i), "2 năm xây dựng giao diện web");
    await user.click(screen.getByRole("button", { name: /lưu thành viên/i }));

    await waitFor(() => {
      expect(screen.getByText("Vũ Gia Huy")).toBeInTheDocument();
    });

    // Edit
    await user.click(screen.getByRole("button", { name: /sửa vũ gia huy/i }));
    const editName = screen.getByLabelText(/họ và tên/i);
    await user.clear(editName);
    await user.type(editName, "Vũ Gia Huy Senior");
    await user.click(screen.getByRole("button", { name: /cập nhật thành viên/i }));

    await waitFor(() => {
      expect(screen.getByText("Vũ Gia Huy Senior")).toBeInTheDocument();
    });

    // Delete
    await user.click(screen.getByRole("button", { name: /xóa vũ gia huy senior/i }));
    await user.click(screen.getByRole("button", { name: /xác nhận xóa/i }));

    await waitFor(() => {
      expect(screen.queryByText("Vũ Gia Huy Senior")).not.toBeInTheDocument();
    });
    expect(fetchSpy).toHaveBeenCalledTimes(4);
  });
});
