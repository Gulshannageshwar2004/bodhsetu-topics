"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  Compass,
  FileText,
  Library,
  ScrollText,
} from "lucide-react";

const MAIN_SITE_ORIGIN = "https://bodhsetu.in";
const LOGO_URL = `${MAIN_SITE_ORIGIN}/icon.png`;

const EXTERNAL_NAV_ITEMS = [
  {
    label: "Notes",
    mobileLabel: "Notes",
    href: `${MAIN_SITE_ORIGIN}/notes`,
    Icon: FileText,
    iconColor: "text-blue-600",
    mobileHover: "hover:border-blue-300 hover:text-blue-700",
  },
  {
    label: "PYQ Papers",
    mobileLabel: "PYQ Papers",
    href: `${MAIN_SITE_ORIGIN}/pyq`,
    Icon: ScrollText,
    iconColor: "text-emerald-600",
    mobileHover: "hover:border-emerald-300 hover:text-emerald-700",
  },
  {
    label: "Free Books",
    mobileLabel: "Free Books",
    href: `${MAIN_SITE_ORIGIN}/books`,
    Icon: Library,
    iconColor: "text-amber-600",
    mobileHover: "hover:border-amber-300 hover:text-amber-700",
  },
] as const;

export default function Navbar() {
  const pathname = usePathname();
  const [logoFailed, setLogoFailed] = useState(false);

  const isTopicsHome = pathname === "/" || pathname === "/topics";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      {/* Main Top Bar */}
      <div className="mx-auto flex h-14 sm:h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Brand Lockup + Desktop Navigation */}
        <div className="flex items-center gap-6 min-w-0">
          <Link
            href="/"
            aria-label="BodhSetu Topics Home"
            className="flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-blue-600 shrink-0"
          >
            {logoFailed ? (
              <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-slate-900 text-sm font-extrabold text-white shrink-0">
                B
              </div>
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={LOGO_URL}
                alt="BodhSetu"
                width={36}
                height={36}
                onError={() => setLogoFailed(true)}
                className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl object-cover shrink-0"
              />
            )}

            <div className="flex items-center gap-2">
              <span className="text-[15px] sm:text-base font-extrabold tracking-tight text-slate-950">
                BodhSetu
              </span>
              <span
                aria-hidden="true"
                className="text-slate-300 font-light select-none"
              >
                /
              </span>
              <span className="rounded-md border border-blue-100 bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                Topics
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 md:flex"
          >
            <Link
              href="/"
              aria-current={isTopicsHome ? "page" : undefined}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-semibold transition outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                isTopicsHome
                  ? "bg-slate-100 text-slate-950"
                  : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-950"
              }`}
            >
              <Compass
                className={`h-3.5 w-3.5 ${
                  isTopicsHome ? "text-blue-600" : "text-slate-400"
                }`}
              />
              Subjects
            </Link>

            {EXTERNAL_NAV_ITEMS.map(({ label, href, Icon, iconColor }) => (
              <a
                key={label}
                href={href}
                referrerPolicy="strict-origin-when-cross-origin"
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-semibold text-slate-600 transition hover:bg-slate-100/80 hover:text-slate-950 outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <Icon className={`h-3.5 w-3.5 ${iconColor}`} />
                {label}
              </a>
            ))}
          </nav>
        </div>

        {/* Right: Primary Main Site Action */}
        <a
          href={MAIN_SITE_ORIGIN}
          referrerPolicy="strict-origin-when-cross-origin"
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 shrink-0"
        >
          <span>BodhSetu Home</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-slate-300" />
        </a>
      </div>

      {/* Mobile Quick Navigation Strip */}
      <nav
        aria-label="Mobile quick links"
        className="flex items-center gap-1.5 overflow-x-auto border-t border-slate-100 bg-slate-50/90 px-4 py-2 whitespace-nowrap [scrollbar-width:none] md:hidden [&::-webkit-scrollbar]:hidden"
      >
        <Link
          href="/"
          aria-current={isTopicsHome ? "page" : undefined}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
            isTopicsHome
              ? "border-blue-200 bg-blue-50 text-blue-700"
              : "border-slate-200/80 bg-white text-slate-700 hover:border-slate-300"
          }`}
        >
          <Compass className="h-3.5 w-3.5 text-blue-600" />
          Subjects
        </Link>

        {EXTERNAL_NAV_ITEMS.map(
          ({ mobileLabel, href, Icon, iconColor, mobileHover }) => (
            <a
              key={mobileLabel}
              href={href}
              referrerPolicy="strict-origin-when-cross-origin"
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition ${mobileHover}`}
            >
              <Icon className={`h-3.5 w-3.5 ${iconColor}`} />
              {mobileLabel}
            </a>
          )
        )}
      </nav>
    </header>
  );
}
