
import "./globals.css";

export const metadata = {
  title: "회원관리 시스템 | Python Fullstack",
  description:
    "React, Next.js, Flask, MariaDB 기반 회원관리 시스템",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
