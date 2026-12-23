import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import TopProgressBar from "./components/TopProgressBar";
import BodhSetuAIButton from "./components/BodhSetuAIButton";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://bodhsetu.in"),
  title: {
    default: "BodhSetu Topics — Free CS & Engineering Tutorials",
    template: "%s | BodhSetu Topics",
  },
  description:
    "Explore structured unit-wise syllabus, step-by-step tutorials, code examples, handwritten notes, PYQs, and free books on BodhSetu.",
  icons: {
    icon: "https://bodhsetu.in/icon.png",
    shortcut: "https://bodhsetu.in/icon.png",
    apple: "https://bodhsetu.in/icon.png",
  },
  openGraph: {
    type: "website",
    siteName: "BodhSetu Topics",
    title: "BodhSetu Topics — Free CS & Engineering Tutorials",
    description:
      "Structured unit-wise syllabus, code examples, and exam-ready tutorials built for college students.",
    images: [
      {
        url: "https://bodhsetu.in/icon.png",
        width: 512,
        height: 512,
        alt: "BodhSetu Topics",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "BodhSetu Topics — Free CS & Engineering Tutorials",
    description:
      "Structured unit-wise syllabus, code examples, and exam-ready tutorials built for college students.",
    images: ["https://bodhsetu.in/icon.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${inter.className} min-h-[100dvh] bg-[#F8FAFC] text-slate-900 antialiased overflow-x-hidden selection:bg-blue-100 selection:text-blue-950`}
      >
        <TopProgressBar />
        {children}
        <BodhSetuAIButton />
      </body>
    </html>
  );
}