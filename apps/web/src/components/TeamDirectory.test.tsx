import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SEED_MEMBERS, TEAM_CONTACT_EMAIL } from "@team-web/contract";
import { TeamDirectory } from "./TeamDirectory";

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

describe("TeamDirectory (#4 Home Page)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders Hero with team name, contact email mailto, CTA to #team-members, and loading skeleton first", async () => {
    let resolveFetch: (value: Response) => void = () => {};
    const pendingPromise = new Promise<Response>((resolve) => {
      resolveFetch = resolve;
    });
    vi.spyOn(globalThis, "fetch").mockReturnValueOnce(pendingPromise);

    render(<TeamDirectory />);

    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    const emailLinks = screen.getAllByRole("link", { name: new RegExp(TEAM_CONTACT_EMAIL, "i") });
    expect(emailLinks.length).toBeGreaterThan(0);
    expect(emailLinks[0]).toHaveAttribute("href", `mailto:${TEAM_CONTACT_EMAIL}`);

    const cta = screen.getByRole("link", { name: /khám phá đội ngũ|xem thành viên/i });
    expect(cta).toHaveAttribute("href", "#team-members");

    expect(screen.getByTestId("team-loading-skeleton")).toBeInTheDocument();

    resolveFetch(
      new Response(JSON.stringify({ items: SEED_MEMBERS, total: SEED_MEMBERS.length }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    await waitFor(() => {
      expect(screen.queryByTestId("team-loading-skeleton")).not.toBeInTheDocument();
    });
    expect(screen.getByText("Nguyễn Minh Anh")).toBeInTheDocument();
  });

  it("renders all 4 seeded member cards with links to /members/:id and filters by role", async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ items: SEED_MEMBERS, total: SEED_MEMBERS.length }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    render(<TeamDirectory />);

    for (const member of SEED_MEMBERS) {
      await waitFor(() => {
        expect(screen.getByText(member.name)).toBeInTheDocument();
      });
      const detailLink = screen.getByRole("link", { name: new RegExp(`Xem chi tiết.*${member.name}`, "i") });
      expect(detailLink).toHaveAttribute("href", `/members/${member.id}`);
    }

    await user.click(screen.getByRole("button", { name: /^FE$/i }));
    expect(screen.getByText("Lê Hoàng Nam")).toBeInTheDocument();
    expect(screen.queryByText("Nguyễn Minh Anh")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^All$/i }));
    expect(screen.getByText("Nguyễn Minh Anh")).toBeInTheDocument();
    expect(screen.getByText("Mai Xuân Sinh")).toBeInTheDocument();
  });

  it("renders empty state when API returns 0 members", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ items: [], total: 0 }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    render(<TeamDirectory />);

    await waitFor(() => {
      expect(screen.getByTestId("team-empty-state")).toBeInTheDocument();
    });
  });

  it("renders friendly error state and retries successfully when Retry is clicked", async () => {
    const user = userEvent.setup();
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValueOnce(new Error("Network down"))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ items: SEED_MEMBERS, total: SEED_MEMBERS.length }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      );

    render(<TeamDirectory />);

    await waitFor(() => {
      expect(screen.getByTestId("team-error-state")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: /thử lại/i }));

    await waitFor(() => {
      expect(screen.getByText("Nguyễn Minh Anh")).toBeInTheDocument();
    });
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });
});
