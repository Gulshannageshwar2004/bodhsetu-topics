"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  BadgeCheck,
  Compass,
  FileEdit,
  FileText,
  Home,
  Library,
  LogIn,
  LogOut,
  Menu,
  ScrollText,
  Search,
  ShieldCheck,
  User,
  X,
} from "lucide-react";

const MAIN_SITE_ORIGIN = "https://bodhsetu.in";
const API_BASE = "https://api.bodhsetu.in";
const LOGO_URL = `${MAIN_SITE_ORIGIN}/icon.png`;

const EXTERNAL_NAV_ITEMS = [
  {
    label: "Notes",
    description: "Branch-wise handwritten PDFs",
    href: `${MAIN_SITE_ORIGIN}/notes`,
    Icon: FileText,
    iconColor: "text-slate-700",
    iconBg: "bg-[#F7F7F5] border-[#E4E4E0]",
  },
  {
    label: "PYQ Papers",
    description: "Previous year university papers",
    href: `${MAIN_SITE_ORIGIN}/pyq`,
    Icon: ScrollText,
    iconColor: "text-emerald-800",
    iconBg: "bg-emerald-50/70 border-emerald-200/70",
  },
  {
    label: "Free Books",
    description: "Reference e-books & novels",
    href: `${MAIN_SITE_ORIGIN}/books`,
    Icon: Library,
    iconColor: "text-amber-800",
    iconBg: "bg-amber-50/70 border-amber-200/70",
  },
] as const;

interface NavAuth {
  authenticated: boolean;
  email: string | null;
  is_admin: boolean;
  is_creator: boolean;
  creator_handle: string | null;
}

const INITIAL_AUTH: NavAuth = {
  authenticated: false,
  email: null,
  is_admin: false,
  is_creator: false,
  creator_handle: null,
};

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const accountMenuRef = useRef<HTMLDivElement | null>(null);

  const [logoFailed, setLogoFailed] = useState(false);
  const [openMenuPath, setOpenMenuPath] = useState<string | null>(null);
  const [accountOpenPath, setAccountOpenPath] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [auth, setAuth] = useState<NavAuth>(INITIAL_AUTH);

  const isTopicsHome = pathname === "/" || pathname === "/topics";
  const isCreatorStudio = pathname?.startsWith("/creator-studio") ?? false;
  const mobileMenuOpen = openMenuPath === pathname;
  const accountMenuOpen = accountOpenPath === pathname;

  const googleLoginHref = `${API_BASE}/api/auth/google/login?origin=${encodeURIComponent(
    MAIN_SITE_ORIGIN
  )}`;

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    const raf = window.requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Lock background page scroll while mobile drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen]);

  // Two-way logout sync with Creator Studio
  useEffect(() => {
    const onLogout = () => {
      setAuth(INITIAL_AUTH);
      setAccountOpenPath(null);
      setOpenMenuPath(null);
    };
    window.addEventListener("bodhsetu-auth-logout", onLogout);
    return () => window.removeEventListener("bodhsetu-auth-logout", onLogout);
  }, []);

  // Lightweight session check with 10s timeout guard (never blocks UI)
  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);

    async function loadSession() {
      let token: string | null = null;
      try {
        token = localStorage.getItem("bodhsetu_auth_token");
      } catch {
        token = null;
      }
      if (!token) return;

      try {
        const res = await fetch(`${API_BASE}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
          signal: controller.signal,
        });
        const data = await res.json().catch(() => null);
        if (cancelled || !data?.authenticated) return;

        setAuth({
          authenticated: true,
          email: data.email || null,
          is_admin: Boolean(data.is_admin),
          is_creator: Boolean(data.is_creator),
          creator_handle: data.creator_handle || null,
        });
      } catch {
        // Silent fail — navbar never blocks reading
      } finally {
        clearTimeout(timer);
      }
    }

    loadSession();
    return () => {
      cancelled = true;
      clearTimeout(timer);
      controller.abort();
    };
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen && !accountMenuOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenuPath(null);
        setAccountOpenPath(null);
      }
    };

    const onMouseDown = (e: MouseEvent) => {
      if (
        accountMenuOpen &&
        accountMenuRef.current &&
        !accountMenuRef.current.contains(e.target as Node)
      ) {
        setAccountOpenPath(null);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, [mobileMenuOpen, accountMenuOpen]);

  const handleQuickSearch = () => {
    setOpenMenuPath(null);
    setAccountOpenPath(null);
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

  const handleSignOut = () => {
    try {
      localStorage.removeItem("bodhsetu_auth_token");
      localStorage.removeItem("bodhsetu_user_email");
    } catch {
      // Ignore storage errors
    }
    setAuth(INITIAL_AUTH);
    setAccountOpenPath(null);
    setOpenMenuPath(null);
    window.dispatchEvent(new Event("bodhsetu-auth-logout"));
  };

  const userInitial = (auth.creator_handle || auth.email || "U")
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b bg-white/95 backdrop-blur-md transition-all duration-200 ${
          isScrolled
            ? "border-[#E4E4E0] shadow-[0_2px_12px_rgba(20,20,19,0.06)]"
            : "border-[#E4E4E0]/85 shadow-none"
        }`}
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2.5 px-3.5 sm:h-16 sm:px-6 lg:px-8">
          {/* Left: Brand Lockup + Desktop Primary Nav */}
          <div className="flex min-w-0 items-center gap-6">
            <Link
              href="/"
              aria-label="BodhSetu Topics Home"
              className="group bs-press flex shrink-0 items-center gap-2 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-[#00796B]"
            >
              {logoFailed ? (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#141413] text-sm font-extrabold text-white sm:h-9 sm:w-9">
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
                  className="h-8 w-8 shrink-0 rounded-xl object-cover transition-transform duration-150 group-hover:scale-[1.03] sm:h-9 sm:w-9"
                />
              )}

              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="text-[15px] font-extrabold tracking-tight text-[#141413] sm:text-base">
                  BodhSetu
                </span>
                <span
                  aria-hidden="true"
                  className="select-none font-light text-[#D4D4CE]"
                >
                  /
                </span>
                <span className="rounded-md border border-[#E4E4E0] bg-[#F7F7F5] px-1.5 py-0.5 text-[10px] font-bold text-[#141413] sm:px-2 sm:text-[11px]">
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
                className={`bs-press inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-[#00796B] ${
                  isTopicsHome
                    ? "bg-[#F0F0EC] text-[#141413]"
                    : "text-[#52524E] hover:bg-[#F7F7F5] hover:text-[#141413]"
                }`}
              >
                <Compass className="h-3.5 w-3.5 text-[#141413]" />
                Subjects
              </Link>

              {EXTERNAL_NAV_ITEMS.map(({ label, href, Icon, iconColor }) => (
                <a
                  key={label}
                  href={href}
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="group bs-press inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-semibold text-[#52524E] hover:bg-[#F7F7F5] hover:text-[#141413] outline-none focus-visible:ring-2 focus-visible:ring-[#00796B]"
                >
                  <Icon
                    className={`h-3.5 w-3.5 transition-transform duration-150 group-hover:scale-110 ${iconColor}`}
                  />
                  {label}
                </a>
              ))}
            </nav>
          </div>

          {/* Right: Quick Search + Main Site + Interactive Account Menu */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={handleQuickSearch}
              aria-label="Search topics"
              className={`bs-press flex h-9 w-9 items-center justify-center rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] text-[#52524E] hover:border-[#CFCFC8] hover:bg-[#F0F0EC] hover:text-[#141413] cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#00796B] ${
                isTopicsHome ? "md:hidden" : "inline-flex"
              }`}
            >
              <Search className="h-4 w-4" />
            </button>

            <a
              href={MAIN_SITE_ORIGIN}
              referrerPolicy="strict-origin-when-cross-origin"
              className="group bs-press hidden items-center gap-1.5 rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3 py-2 text-xs font-semibold text-[#141413] hover:bg-[#F0F0EC] outline-none focus-visible:ring-2 focus-visible:ring-[#00796B] md:inline-flex"
            >
              <span>Main Site</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#6B6B66] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>

            {/* Desktop Account Menu */}
            <div ref={accountMenuRef} className="relative hidden md:block">
              <button
                type="button"
                aria-label="Open account menu"
                aria-expanded={accountMenuOpen}
                onClick={() =>
                  setAccountOpenPath((prev) =>
                    prev === pathname ? null : pathname
                  )
                }
                className={`bs-press inline-flex h-9 items-center gap-2 rounded-xl border px-2.5 text-xs font-semibold cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#00796B] ${
                  auth.authenticated
                    ? "border-[#141413] bg-[#141413] text-white hover:bg-[#2A2A27]"
                    : "border-[#E4E4E0] bg-white text-[#141413] hover:bg-[#F7F7F5]"
                }`}
              >
                {auth.authenticated ? (
                  <>
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/15 text-[11px] font-bold">
                      {userInitial}
                    </span>
                    <span className="max-w-[110px] truncate">
                      {auth.creator_handle
                        ? `@${auth.creator_handle}`
                        : "Account"}
                    </span>
                  </>
                ) : (
                  <>
                    <User className="h-3.5 w-3.5 text-[#52524E]" />
                    <span>Account</span>
                  </>
                )}
              </button>

              {accountMenuOpen && (
                <div className="bs-modal-pop absolute right-0 mt-2 w-72 overflow-hidden rounded-2xl border border-[#E4E4E0] bg-white shadow-[0_12px_32px_rgba(20,20,19,0.12)]">
                  <div className="border-b border-[#EFEFEC] bg-[#FAFAF8] px-4 py-3.5">
                    {auth.authenticated ? (
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#141413] text-xs font-bold text-white">
                          {userInitial}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            <span className="truncate text-xs font-bold text-[#141413]">
                              {auth.creator_handle
                                ? `@${auth.creator_handle}`
                                : "BodhSetu Member"}
                            </span>
                            {auth.is_creator && (
                              <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                            )}
                          </div>
                          <p className="truncate text-[11px] text-[#6B6B66]">
                            {auth.email}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <p className="text-xs font-bold text-[#141413]">
                          BodhSetu Account
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#6B6B66]">
                          Sign in to write study guides &amp; track your reads
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="p-2 space-y-1">
                    <Link
                      href="/creator-studio"
                      onClick={() => setAccountOpenPath(null)}
                      className={`bs-press flex items-start gap-2.5 rounded-xl px-3 py-2.5 ${
                        isCreatorStudio
                          ? "bg-[#F0F0EC] text-[#141413]"
                          : "text-[#141413] hover:bg-[#F7F7F5]"
                      }`}
                    >
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800">
                        <FileEdit className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold leading-tight">
                          {auth.is_creator
                            ? "Creator Studio"
                            : "Create Educational Content"}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#6B6B66]">
                          {auth.is_creator
                            ? "Write guides, analytics & 70% UPI"
                            : "Write GFG-style guides & earn 70%"}
                        </div>
                      </div>
                    </Link>

                    {auth.is_creator && auth.creator_handle && (
                      <Link
                        href={`/creator/${auth.creator_handle}`}
                        onClick={() => setAccountOpenPath(null)}
                        className="group bs-press flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-[#52524E] hover:bg-[#F7F7F5] hover:text-[#141413]"
                      >
                        <span className="inline-flex items-center gap-2">
                          <User className="h-3.5 w-3.5" />
                          Public Educator Profile
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#7A7A74] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </Link>
                    )}

                    {auth.is_admin && (
                      <Link
                        href="/creator-studio"
                        onClick={() => setAccountOpenPath(null)}
                        className="bs-press flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-50"
                      >
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                        Admin Editorial &amp; Payout Desk
                      </Link>
                    )}

                    <a
                      href={MAIN_SITE_ORIGIN}
                      referrerPolicy="strict-origin-when-cross-origin"
                      className="group bs-press flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-[#52524E] hover:bg-[#F7F7F5] hover:text-[#141413]"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Home className="h-3.5 w-3.5" />
                        BodhSetu Dashboard
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#7A7A74] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>

                    <div className="my-1 border-t border-[#EFEFEC]" />

                    {auth.authenticated ? (
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="bs-press flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#6B6B66] hover:bg-red-50 hover:text-red-800 cursor-pointer"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Sign Out
                      </button>
                    ) : (
                      <a
                        href={googleLoginHref}
                        className="bs-press flex w-full items-center justify-center gap-2 rounded-xl bg-[#141413] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#2A2A27]"
                      >
                        <LogIn className="h-3.5 w-3.5" />
                        Sign in with Google
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Account/Menu Trigger */}
            <button
              type="button"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-topics-drawer"
              onClick={() =>
                setOpenMenuPath((prev) => (prev === pathname ? null : pathname))
              }
              className="bs-press flex h-9 items-center gap-1.5 rounded-xl border border-[#E4E4E0] bg-white px-2.5 text-[#141413] hover:bg-[#F7F7F5] cursor-pointer md:hidden"
            >
              {auth.authenticated && !mobileMenuOpen && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#141413] text-[10px] font-bold text-white">
                  {userInitial}
                </span>
              )}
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
            className="bs-backdrop-fade absolute inset-0 bg-[#141413]/35 backdrop-blur-[1px]"
          />

          <nav
            id="mobile-topics-drawer"
            aria-label="Mobile navigation menu"
            className="bs-fade-up relative max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-b border-[#E4E4E0] bg-white px-3.5 pb-5 pt-3.5 shadow-xl"
          >
            {/* Account & Creator Studio Section */}
            <div className="mb-3 rounded-2xl border border-[#E4E4E0] bg-[#FAFAF8] p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#141413] text-xs font-bold text-white">
                    {auth.authenticated ? (
                      userInitial
                    ) : (
                      <User className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="truncate text-xs font-bold text-[#141413]">
                        {auth.authenticated
                          ? auth.creator_handle
                            ? `@${auth.creator_handle}`
                            : "Your Account"
                          : "BodhSetu Account"}
                      </span>
                      {auth.is_creator && (
                        <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                      )}
                    </div>
                    <p className="truncate text-[11px] text-[#6B6B66]">
                      {auth.authenticated
                        ? auth.email
                        : "Write guides & earn 70% AdSense share"}
                    </p>
                  </div>
                </div>

                {auth.authenticated ? (
                  <button
                    type="button"
                    onClick={handleSignOut}
                    aria-label="Sign out"
                    className="bs-press rounded-lg border border-[#E4E4E0] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#52524E] hover:text-red-700 cursor-pointer"
                  >
                    Sign out
                  </button>
                ) : (
                  <a
                    href={googleLoginHref}
                    className="bs-press shrink-0 rounded-lg bg-[#141413] px-3 py-1.5 text-[11px] font-semibold text-white"
                  >
                    Sign in
                  </a>
                )}
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2">
                <Link
                  href="/creator-studio"
                  onClick={() => setOpenMenuPath(null)}
                  className="group bs-press flex items-center justify-between rounded-xl bg-[#141413] px-3.5 py-2.5 text-white"
                >
                  <div className="flex items-center gap-2.5">
                    <FileEdit className="h-4 w-4 text-emerald-400 shrink-0" />
                    <div>
                      <div className="text-xs font-bold leading-tight">
                        {auth.is_creator
                          ? "Open Creator Studio"
                          : "Create Educational Content"}
                      </div>
                      <div className="text-[10px] text-white/70">
                        Write a guide · Admin reviewed · 70% UPI share
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-white/70 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>

                {auth.is_creator && auth.creator_handle && (
                  <Link
                    href={`/creator/${auth.creator_handle}`}
                    onClick={() => setOpenMenuPath(null)}
                    className="group bs-press flex items-center justify-between rounded-xl border border-[#E4E4E0] bg-white px-3.5 py-2 text-xs font-semibold text-[#141413]"
                  >
                    <span>View My Educator Profile</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#6B6B66] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                )}
              </div>
            </div>

            {/* Study Navigation Links */}
            <div className="space-y-1.5">
              <Link
                href="/"
                onClick={() => setOpenMenuPath(null)}
                className={`bs-press flex items-center justify-between rounded-xl border px-3 py-2.5 ${
                  isTopicsHome
                    ? "border-[#141413] bg-[#F7F7F5] text-[#141413]"
                    : "border-[#E4E4E0] bg-white text-[#141413] hover:bg-[#FAFAF8]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4E4E0] bg-white text-[#141413]">
                    <Compass className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold leading-tight">
                      Explore Subjects &amp; Tracks
                    </div>
                    <div className="text-[11px] text-[#6B6B66]">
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
                    className="group bs-press flex items-center justify-between rounded-xl border border-[#E4E4E0] bg-white px-3 py-2.5 text-[#141413] hover:bg-[#FAFAF8]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${iconBg} ${iconColor}`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold leading-tight text-[#141413]">
                          {label}
                        </div>
                        <div className="truncate text-[11px] text-[#6B6B66]">
                          {description}
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#7A7A74] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                )
              )}
            </div>

            <div className="mt-3 border-t border-[#EFEFEC] pt-3">
              <a
                href={MAIN_SITE_ORIGIN}
                referrerPolicy="strict-origin-when-cross-origin"
                className="group bs-press flex w-full items-center justify-center gap-2 rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] py-2.5 text-xs font-semibold text-[#141413] hover:bg-[#F0F0EC]"
              >
                <Home className="h-3.5 w-3.5 text-[#52524E]" />
                <span>Go to BodhSetu Main Dashboard</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#6B6B66] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}