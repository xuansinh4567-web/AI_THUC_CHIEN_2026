import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { ArrowUpRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { TEAM_CONTACT_EMAIL } from "@team-web/contract";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AI Thực Chiến Team — Studio Giới thiệu đội ngũ PM, BA, FE, BE",
  description:
    "Website giới thiệu năng lực đội ngũ 4 thành viên PM, BA, FE, BE cùng hồ sơ chi tiết và Admin CMS.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="vi"
      className={`${inter.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <body className="flex min-h-screen flex-col overflow-x-hidden bg-[#f8f9ff] font-sans text-[#0b1c30] antialiased">
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-slate-200/80 bg-white">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-[#434655] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <div className="space-y-1">
              <p className="font-display text-base font-bold text-[#0b1c30]">
                AI Thực Chiến Studio
              </p>
              <p className="text-xs text-slate-500">
                Kỹ thuật thực chiến — Tốc độ, chuẩn mực và khả năng mở rộng quy mô.
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="font-mono text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                Liên hệ trực tiếp
              </p>
              <a
                href={`mailto:${TEAM_CONTACT_EMAIL}`}
                className="mt-0.5 inline-flex items-center gap-1 font-mono text-sm font-semibold text-[#1d4ed8] hover:underline"
              >
                <span>{TEAM_CONTACT_EMAIL}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
