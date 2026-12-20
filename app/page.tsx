import type { Metadata } from "next";
import {
  ArrowUpRight,
  FileText,
  Home,
  LayoutGrid,
  Library,
  ScrollText,
} from "lucide-react";
import Navbar from "./components/Navbar";
import TopicsExplorer, { type SafeSubject } from "./components/TopicsExplorer";
import { getAllSubjects } from "../sanity/lib/queries";

export const revalidate = 300; // Revalidate subject list every 5 minutes

export const metadata: Metadata = {
  title: "BodhSetu Topics — Free Engineering & Computer Science Study Guides",
  description:
    "Unit-wise syllabus, clear concept explanations, code examples, and exam-focused tutorials across Computer Science, Data Science, AI, and Engineering.",
};

const ALLOWED_COLORS = new Set([
  "blue",
  "green",
  "teal",
  "amber",
  "orange",
  "purple",
  "rose",
]);

function isSafeSlug(slug?: string | null): slug is string {
  if (typeof slug !== "string") return false;
  const trimmed = slug.trim();
  return (
    trimmed.length >= 1 &&
    trimmed.length <= 120 &&
    /^[a-z0-9-]+$/i.test(trimmed)
  );
}

function sanitizeText(
  value: unknown,
  fallback: string,
  maxLength: number
): string {
  if (typeof value !== "string") return fallback;
  const cleaned = value.replace(/\s+/g, " ").trim();
  return cleaned ? cleaned.slice(0, maxLength) : fallback;
}

function toSafeCount(value: unknown): number {
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? Math.min(999, Math.floor(num)) : 0;
}

export default async function TopicsExplorePage() {
  const rawSubjects = await getAllSubjects().catch(() => []);

  const subjects: SafeSubject[] = Array.isArray(rawSubjects)
    ? rawSubjects
        .filter((s) => s && isSafeSlug(s.slug))
        .map((s) => {
          const rawColor =
            typeof s.cardColor === "string"
              ? s.cardColor.trim().toLowerCase()
              : "blue";

          return {
            id: sanitizeText(s._id, s.slug, 80),
            title: sanitizeText(s.title, "Untitled Subject", 120),
            slug: s.slug.trim(),
            branchTag: sanitizeText(s.branchTag, "Computer Science", 48),
            shortDescription: sanitizeText(
              s.shortDescription,
              "Complete structured syllabus, key concepts, and exam-ready topic explanations.",
              220
            ),
            cardColor: ALLOWED_COLORS.has(rawColor) ? rawColor : "blue",
            unitCount: toSafeCount(s.unitCount),
            topicCount: toSafeCount(s.topicCount),
          };
        })
    : [];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 pb-20 md:pb-0">
      <Navbar />

      <main>
        <TopicsExplorer subjects={subjects} />

        {/* Companion Study Resources */}
        <section className="mx-auto max-w-6xl px-3.5 pb-10 sm:px-6 lg:px-8 lg:pb-14">
          <div className="border-t border-slate-200/80 pt-8 sm:pt-10">
            <div className="mb-5 max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                More on BodhSetu
              </p>
              <h2 className="mt-1 text-base font-bold tracking-tight text-slate-950 sm:text-xl">
                Pair these guides with notes, PYQs, and free books
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
              <a
                href="https://bodhsetu.in/notes"
                className="group flex items-start gap-3.5 rounded-2xl border border-slate-200/85 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all hover:border-blue-300 hover:shadow-sm sm:flex-col sm:justify-between sm:p-5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-950 sm:text-base">
                      Handwritten Notes
                    </h3>
                    <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-600 shrink-0" />
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Unit-wise handwritten PDFs across B.Tech, Polytechnic,
                    Pharmacy, MBA, M.Tech &amp; Nursing.
                  </p>
                </div>
              </a>

              <a
                href="https://bodhsetu.in/pyq"
                className="group flex items-start gap-3.5 rounded-2xl border border-slate-200/85 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all hover:border-emerald-300 hover:shadow-sm sm:flex-col sm:justify-between sm:p-5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50 text-emerald-600">
                  <ScrollText className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-950 sm:text-base">
                      PYQ Papers
                    </h3>
                    <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-600 shrink-0" />
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Previous year question papers sorted by branch, semester,
                    and exam year — always free.
                  </p>
                </div>
              </a>

              <a
                href="https://bodhsetu.in/books"
                className="group flex items-start gap-3.5 rounded-2xl border border-slate-200/85 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all hover:border-amber-300 hover:shadow-sm sm:flex-col sm:justify-between sm:p-5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-200/70 bg-amber-50 text-amber-600">
                  <Library className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-950 sm:text-base">
                      Free Books Library
                    </h3>
                    <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-amber-600 shrink-0" />
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Reference e-books, classic novels, and self-growth titles
                    free to read online or download.
                  </p>
                </div>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-slate-200/80 bg-white py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p className="font-medium text-center sm:text-left">
            © {new Date().getFullYear()}{" "}
            <a
              href="https://bodhsetu.in"
              className="font-bold text-slate-900 hover:text-blue-600 transition-colors"
            >
              BodhSetu
            </a>{" "}
            · Study Guides, Notes, PYQs &amp; Books
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 font-semibold text-slate-600">
            <a
              href="https://bodhsetu.in/notes"
              className="hover:text-blue-600 transition-colors"
            >
              Notes
            </a>
            <a
              href="https://bodhsetu.in/pyq"
              className="hover:text-blue-600 transition-colors"
            >
              PYQ Papers
            </a>
            <a
              href="https://bodhsetu.in/books"
              className="hover:text-blue-600 transition-colors"
            >
              Free Books
            </a>
            <a
              href="https://bodhsetu.in"
              className="hover:text-blue-600 transition-colors"
            >
              Main Site
            </a>
          </div>
        </div>
      </footer>

      {/* Mobile App-Style Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Topics Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-slate-200/85 bg-white/95 backdrop-blur-md px-1.5 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(15,23,42,0.04)]"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          <a
            href="#departments"
            className="flex flex-col items-center justify-center gap-0.5 rounded-xl bg-slate-100/90 py-1.5 text-[10px] font-semibold text-slate-950"
          >
            <LayoutGrid className="h-[18px] w-[18px] text-blue-600" />
            <span>Tracks</span>
          </a>
          <a
            href="https://bodhsetu.in"
            className="flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold text-slate-500 hover:text-slate-900"
          >
            <Home className="h-[18px] w-[18px] text-slate-400" />
            <span>Home</span>
          </a>
          <a
            href="https://bodhsetu.in/notes"
            className="flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold text-slate-500 hover:text-slate-900"
          >
            <FileText className="h-[18px] w-[18px] text-blue-600" />
            <span>Notes</span>
          </a>
          <a
            href="https://bodhsetu.in/pyq"
            className="flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold text-slate-500 hover:text-slate-900"
          >
            <ScrollText className="h-[18px] w-[18px] text-emerald-600" />
            <span>PYQ</span>
          </a>
          <a
            href="https://bodhsetu.in/books"
            className="flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold text-slate-500 hover:text-slate-900"
          >
            <Library className="h-[18px] w-[18px] text-amber-600" />
            <span>Books</span>
          </a>
        </div>
      </nav>
    </div>
  );
}