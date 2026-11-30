import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { TEAM_CONTACT_EMAIL } from "@team-web/contract";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Thực Chiến Team — Giới thiệu đội ngũ PM, BA, FE, BE",
  description:
    "Website giới thiệu năng lực đội ngũ 4 thành viên PM, BA, FE, BE cùng hồ sơ chi tiết và Admin CMS.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className="flex min-h-screen flex-col overflow-x-hidden antialiased">
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-slate-200/80 bg-white">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <p className="font-medium text-slate-700">
              AI Thực Chiến Team · PM · BA · FE · BE
            </p>
            <p>
              Liên hệ hợp tác:{" "}
              <a
                href={`mailto:${TEAM_CONTACT_EMAIL}`}
                className="font-semibold text-blue-700 hover:underline"
              >
                {TEAM_CONTACT_EMAIL}
              </a>
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
