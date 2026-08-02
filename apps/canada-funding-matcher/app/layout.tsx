import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "캐나다 정책자금 매칭 AI",
  description:
    "캐나다 정책자금 프로그램을 AI로 매칭하고, 과거 성공 사례를 학습해 제안서 초안을 생성합니다.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
