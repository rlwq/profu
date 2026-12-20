import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import "katex/dist/katex.min.css";
import "./globals.css";

const nunito = Nunito({ subsets: ["latin", "latin-ext", "cyrillic"] });

export const metadata: Metadata = {
  title: "Profu",
  description: "Grade 9 exam prep for Moldova",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={nunito.className}>{children}</body>
    </html>
  );
}
