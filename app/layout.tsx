import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BodhSetu Topics — Free CS & Engineering Tutorials",
  description:
    "Explore structured unit-wise syllabus, step-by-step tutorials, code examples, handwritten notes, PYQs, and free books on BodhSetu.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}