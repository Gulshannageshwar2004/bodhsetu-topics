"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Compass,
  FileText,
  Home,
  Library,
  Menu,
  ScrollText,
  Search,
  X,
} from "lucide-react";

const MAIN_SITE_ORIGIN = "https://bodhsetu.in";
const LOGO_URL = `${MAIN_SITE_ORIGIN}/icon.png`;

const EXTERNAL_NAV_ITEMS = [
  {
    label: "Notes",
    description: "Branch-wise handwritten PDFs",
    href: `${MAIN_SITE_ORIGIN}/notes`,
    Icon: FileText,
    iconColor: "text-blue-600",
    iconBg: "bg-blue-50 border-blue-100",
  },
  {
    label: "PYQ Papers",
    description: "Previous year university papers",
    href: `${MAIN_SITE_ORIGIN}/pyq`,
    Icon: ScrollText,
    iconColor: "text-emerald-600",
    iconBg: "bg-emerald-50 border-emerald-100",
  },
  {
    label: "Free Books",
    description: "Reference e-books & novels",
    href: `${MAIN_SITE_ORIGIN}/books`,
    Icon: Library,
    iconColor: "text-amber-600",
    iconBg: "bg-amber-50 border-amber-100",
  },
] as const;

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [logoFailed, setLogoFailed] = useState(false);
  const [openMenuPath, setOpenMenuPath] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);

  const isTopicsHome = pathname === "/" || pathname === "/topics";
  const mobileMenuOpen = openMenuPath === pathname;

  // Subtle scroll elevation (Linear / Vercel Docs pattern)
  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Escape key closes mobile drawer cleanly
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenuPath(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const handleQuickSearch = () => {
    setOpenMenuPath(null);
    if (isTopicsHome) {
      const searchEl = document.getElementById(
        "topics-search"
      ) as HTMLInputElement | null;
      if (searchEl) {
        searchEl.scrollIntoView({ behavior: "smooth", block: "center" });
        setTimeout(() => searchEl.focus({ preventScroll: true }), 180);
        return;
      }
    }
    router.push("/#topics-search");
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b bg-white/95 backdrop-blur-md transition-shadow duration-200 ${
          isScrolled
            ? "border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.05)]"
            : "border-slate-200/75 shadow-none"
        }`}
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-3.5 sm:h-16 sm:px-6 lg:px-8">
          {/* Left: Brand Lockup + Desktop Nav */}
          <div className="flex min-w-0 items-center gap-6">
            <Link
              href="/"
              aria-label="BodhSetu Topics Home"
              className="flex shrink-0 items-center gap-2 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              {logoFailed ? (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-sm font-extrabold text-white sm:h-9 sm:w-9">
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
                  className="h-8 w-8 shrink-0 rounded-xl object-cover sm:h-9 sm:w-9"
                />
              )}

              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="text-[15px] font-extrabold tracking-tight text-slate-950 sm:text-base">
                  BodhSetu
                </span>
                <span
                  aria-hidden="true"
                  className="select-none font-light text-slate-300"
                >
                  /
                </span>
                <span className="rounded-md border border-blue-100 bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-700 sm:px-2 sm:text-[11px]">
                  Topics
                </span>
              </div>
            </Link>

            {/* Desktop Primary Navigation */}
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

          {/* Right: Quick Search + Main Site CTA + Mobile Menu Trigger */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={handleQuickSearch}
              aria-label="Search topics"
              className={`flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/90 bg-slate-50 text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-950 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                isTopicsHome ? "md:hidden" : "inline-flex"
              }`}
            >
              <Search className="h-4 w-4" />
            </button>

            <a
              href={MAIN_SITE_ORIGIN}
              referrerPolicy="strict-origin-when-cross-origin"
              className="hidden items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 md:inline-flex"
            >
              <span>BodhSetu Home</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-slate-300" />
            </a>

            <a
              href={MAIN_SITE_ORIGIN}
              referrerPolicy="strict-origin-when-cross-origin"
              className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-2.5 py-2 text-[11px] font-semibold text-white transition active:scale-[0.98] md:hidden"
            >
              <span>Main Site</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-slate-300" />
            </a>

            <button
              type="button"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-topics-drawer"
              onClick={() =>
                setOpenMenuPath((prev) => (prev === pathname ? null : pathname))
              }
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/90 bg-white text-slate-700 transition hover:bg-slate-100 hover:text-slate-950 cursor-pointer md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-[18px] w-[18px]" />
              ) : (
                <Menu className="h-[18px] w-[18px]" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Down Sheet Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 top-14 z-50 md:hidden">
          <div
            aria-hidden="true"
            onClick={() => setOpenMenuPath(null)}
            className="absolute inset-0 bg-slate-950/35 backdrop-blur-[1px]"
          />

          <nav
            id="mobile-topics-drawer"
            aria-label="Mobile navigation menu"
            className="relative border-b border-slate-200 bg-white px-3.5 pb-4 pt-3 shadow-xl"
          >
            <div className="space-y-1.5">
              <Link
                href="/"
                onClick={() => setOpenMenuPath(null)}
                className={`flex items-center justify-between rounded-xl border px-3 py-2.5 transition ${
                  isTopicsHome
                    ? "border-blue-200 bg-blue-50/70 text-blue-900"
                    : "border-slate-200/80 bg-slate-50/60 text-slate-800 hover:bg-slate-100/80"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-100 bg-white text-blue-600">
                    <Compass className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold leading-tight">
                      Explore Subjects &amp; Tracks
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Unit-wise syllabus &amp; concept guides
                    </div>
                  </div>
                </div>
              </Link>

              {EXTERNAL_NAV_ITEMS.map(
                ({ label, description, href, Icon, iconColor, iconBg }) => (
                  <a
                    key={label}
                    href={href}
                    referrerPolicy="strict-origin-when-cross-origin"
                    className="flex items-center justify-between rounded-xl border border-slate-200/75 bg-white px-3 py-2.5 text-slate-800 transition hover:bg-slate-50"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${iconBg} ${iconColor}`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold leading-tight text-slate-900">
                          {label}
                        </div>
                        <div className="truncate text-[11px] text-slate-500">
                          {description}
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400" />
                  </a>
                )
              )}
            </div>

            <div className="mt-3 border-t border-slate-100 pt-3">
              <a
                href={MAIN_SITE_ORIGIN}
                referrerPolicy="strict-origin-when-cross-origin"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                <Home className="h-3.5 w-3.5 text-blue-300" />
                <span>Go to BodhSetu Main Dashboard</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-300" />
              </a>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}