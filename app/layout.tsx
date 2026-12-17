import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "우리 가족 달력",
  description: "가족 일정을 한눈에 보는 월별 달력",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body className="antialiased">{children}</body>
    </html>
  );
}
