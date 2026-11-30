import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SEED_MEMBERS, TEAM_CONTACT_EMAIL } from "@team-web/contract";
import { MemberDetailView } from "./MemberDetailView";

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

describe("MemberDetailView (#5 /members/[id])", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders full member profile, experience, featured projects, contact links, and back link", async () => {
    const member = SEED_MEMBERS[0]!;
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ item: member }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    render(<MemberDetailView memberId={member.id} />);

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: member.name })).toBeInTheDocument();
    });

    expect(screen.getByText(member.bio)).toBeInTheDocument();
    for (const exp of member.experience) {
      expect(screen.getByText(exp)).toBeInTheDocument();
    }
    for (const proj of member.featuredProjects) {
      expect(screen.getByText(proj.title)).toBeInTheDocument();
    }

    const emailLinks = screen.getAllByRole("link", { name: new RegExp(TEAM_CONTACT_EMAIL, "i") });
    expect(emailLinks.length).toBeGreaterThan(0);
    expect(emailLinks[0]).toHaveAttribute("href", `mailto:${TEAM_CONTACT_EMAIL}`);

    const backLink = screen.getByRole("link", { name: /quay lại danh sách/i });
    expect(backLink).toHaveAttribute("href", "/");

    const githubLink = screen.getByRole("link", { name: /github/i });
    expect(githubLink).toHaveAttribute("rel", "noopener noreferrer");
    expect(githubLink).toHaveAttribute("target", "_blank");
  });

  it("renders friendly 404 state when member ID is not found", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ error: "Không tìm thấy thành viên" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      }),
    );

    render(<MemberDetailView memberId="unknown-member" />);

    await waitFor(() => {
      expect(screen.getByTestId("member-not-found")).toBeInTheDocument();
    });
    expect(screen.getByRole("link", { name: /quay lại danh sách/i })).toHaveAttribute("href", "/");
  });
});
