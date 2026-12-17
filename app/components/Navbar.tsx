import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  Compass,
  FileText,
  Library,
} from "lucide-react";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      {/* Main Top Bar */}
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-white border border-gray-100 p-1 shadow-sm flex items-center justify-center overflow-hidden shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://bodhsetu.in/icon.png"
                alt="BodhSetu"
                className="w-full h-full object-contain"
              />
            </div>
          <div>
            <span className="block text-base font-extrabold leading-tight tracking-tight text-slate-900">
              BodhSetu <span className="text-blue-600">Topics</span>
            </span>
            <span className="block text-[11px] font-medium text-slate-500">
              Structured Learning &amp; Study Guides
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-600 md:flex">
          <Link href="/" className="text-blue-600">
            Explore Topics
          </Link>
          <a
            href="https://bodhsetu.in"
            className="flex items-center gap-1.5 transition hover:text-blue-600"
          >
            <FileText className="h-4 w-4 text-blue-600" />
            Handwritten Notes
          </a>
          <a
            href="https://bodhsetu.in/pyq"
            className="flex items-center gap-1.5 transition hover:text-blue-600"
          >
            <BookOpen className="h-4 w-4 text-emerald-600" />
            PYQ Vault
          </a>
          <a
            href="https://bodhsetu.in"
            className="flex items-center gap-1.5 transition hover:text-blue-600"
          >
            <Library className="h-4 w-4 text-purple-600" />
            Free Books Library
          </a>
        </nav>

        <a
          href="https://bodhsetu.in"
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-blue-600 sm:px-4 sm:text-sm"
        >
          Visit BodhSetu
          <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>

      {/* Mobile Quick Navigation Strip */}
      <nav
        aria-label="Mobile quick links"
        className="flex items-center gap-2 overflow-x-auto border-t border-slate-100 bg-slate-50/90 px-4 py-2 whitespace-nowrap [scrollbar-width:none] md:hidden [&::-webkit-scrollbar]:hidden"
      >
        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700"
        >
          <Compass className="h-3.5 w-3.5" />
          Explore Topics
        </Link>
        <a
          href="https://bodhsetu.in"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-700"
        >
          <FileText className="h-3.5 w-3.5 text-blue-600" />
          Handwritten Notes
        </a>
        <a
          href="https://bodhsetu.in/pyq"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-700 transition hover:border-emerald-300 hover:text-emerald-700"
        >
          <BookOpen className="h-3.5 w-3.5 text-emerald-600" />
          PYQ Vault
        </a>
        <a
          href="https://bodhsetu.in"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-700 transition hover:border-purple-300 hover:text-purple-700"
        >
          <Library className="h-3.5 w-3.5 text-purple-600" />
          Free Books Library
        </a>
      </nav>
    </header>
  );
}