import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  ArrowUpRight,
  BookMarked,
  Clock,
  FileText,
  Layers,
  Library,
  ScrollText,
} from "lucide-react";
import Navbar from "./components/Navbar";
import { getAllSubjects } from "../sanity/lib/queries";

export const metadata: Metadata = {
  title: "BodhSetu Topics — Free Engineering & Computer Science Study Guides",
  description:
    "Unit-wise syllabus, clear concept explanations, code examples, and exam-focused tutorials across Computer Science, Data Science, AI, and Engineering.",
};

const ACCENT_STYLES: Record<
  string,
  {
    topBar: string;
    tag: string;
    hoverBorder: string;
    cta: string;
  }
> = {
  blue: {
    topBar: "bg-blue-600",
    tag: "bg-blue-50 text-blue-700 border-blue-100",
    hoverBorder: "hover:border-blue-300",
    cta: "text-blue-700 group-hover:text-blue-800",
  },
  green: {
    topBar: "bg-emerald-600",
    tag: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
    hoverBorder: "hover:border-emerald-300",
    cta: "text-emerald-700 group-hover:text-emerald-800",
  },
  teal: {
    topBar: "bg-teal-600",
    tag: "bg-teal-50 text-teal-700 border-teal-200/70",
    hoverBorder: "hover:border-teal-300",
    cta: "text-teal-700 group-hover:text-teal-800",
  },
  amber: {
    topBar: "bg-amber-500",
    tag: "bg-amber-50 text-amber-800 border-amber-200/80",
    hoverBorder: "hover:border-amber-300",
    cta: "text-amber-700 group-hover:text-amber-800",
  },
  orange: {
    topBar: "bg-amber-600",
    tag: "bg-amber-50 text-amber-800 border-amber-200/80",
    hoverBorder: "hover:border-amber-300",
    cta: "text-amber-700 group-hover:text-amber-800",
  },
  purple: {
    topBar: "bg-slate-800",
    tag: "bg-slate-100 text-slate-700 border-slate-200",
    hoverBorder: "hover:border-slate-400",
    cta: "text-slate-800 group-hover:text-slate-950",
  },
  rose: {
    topBar: "bg-rose-600",
    tag: "bg-rose-50 text-rose-700 border-rose-200/70",
    hoverBorder: "hover:border-rose-300",
    cta: "text-rose-700 group-hover:text-rose-800",
  },
};

function isSafeSlug(slug?: string | null): slug is string {
  return typeof slug === "string" && /^[a-z0-9-]+$/i.test(slug.trim());
}

export default async function TopicsExplorePage() {
  const rawSubjects = await getAllSubjects().catch(() => []);
  const subjects = Array.isArray(rawSubjects)
    ? rawSubjects.filter((s) => s && isSafeSlug(s.slug))
    : [];

  const totalUnits = subjects.reduce(
    (sum, s) => sum + (Number(s.unitCount) || 0),
    0
  );
  const totalTopics = subjects.reduce(
    (sum, s) => sum + (Number(s.topicCount) || 0),
    0
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <Navbar />

      {/* Editorial Hero Section */}
      <section className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                BodhSetu Study Guides
              </p>
              <h1 className="mt-2.5 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
                Structured subject guides, built for university exams.
              </h1>
              <p className="mt-3.5 text-sm leading-relaxed text-slate-600 sm:text-base">
                Unit-wise syllabus breakdowns, worked code examples, and
                concise topic explanations written for fast revision and clear
                fundamentals.
              </p>
            </div>

            {subjects.length > 0 && (
              <div className="grid grid-cols-3 divide-x divide-slate-200/80 rounded-2xl border border-slate-200/80 bg-slate-50/70 px-2 py-3 sm:w-fit">
                <div className="px-4 text-center sm:text-left">
                  <div className="text-lg font-extrabold text-slate-950 tabular-nums sm:text-xl">
                    {subjects.length}
                  </div>
                  <div className="text-[11px] font-medium text-slate-500">
                    {subjects.length === 1 ? "Subject" : "Subjects"}
                  </div>
                </div>
                <div className="px-4 text-center sm:text-left">
                  <div className="text-lg font-extrabold text-slate-950 tabular-nums sm:text-xl">
                    {totalUnits}
                  </div>
                  <div className="text-[11px] font-medium text-slate-500">
                    Units
                  </div>
                </div>
                <div className="px-4 text-center sm:text-left">
                  <div className="text-lg font-extrabold text-blue-600 tabular-nums sm:text-xl">
                    {totalTopics}
                  </div>
                  <div className="text-[11px] font-medium text-slate-500">
                    Guides
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">
              Explore Subjects
            </h2>
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Pick a subject to open its unit-wise syllabus, recommended books,
              and topic guides.
            </p>
          </div>
          <span className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 tabular-nums">
            {subjects.length}{" "}
            {subjects.length === 1 ? "Subject" : "Subjects"}
          </span>
        </div>

        {subjects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-base font-bold text-slate-800">
              No subjects published yet
            </p>
            <p className="mt-1.5 text-xs text-slate-500 sm:text-sm">
              Publish your first subject from{" "}
              <Link
                href="/studio"
                className="font-semibold text-blue-600 underline hover:text-blue-700"
              >
                BodhSetu Studio
              </Link>
              .
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {subjects.map((subject) => {
              const style =
                ACCENT_STYLES[subject.cardColor || "blue"] ||
                ACCENT_STYLES.blue;
              const unitCount = Number(subject.unitCount) || 0;
              const topicCount = Number(subject.topicCount) || 0;
              const hasTopics = topicCount > 0;

              return (
                <Link
                  key={subject._id}
                  href={`/${subject.slug}`}
                  className={`group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/85 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${style.hoverBorder}`}
                >
                  {/* Subtle Top Accent Bar */}
                  <div className={`h-1 w-full ${style.topBar}`} />

                  <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`inline-block rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${style.tag}`}
                        >
                          {subject.branchTag || "Computer Science"}
                        </span>

                        {!hasTopics && (
                          <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                            <Clock className="h-3 w-3" />
                            Syllabus only
                          </span>
                        )}
                      </div>

                      <h3 className="mt-3.5 text-lg font-bold leading-snug tracking-tight text-slate-950 group-hover:text-blue-700 transition-colors">
                        {subject.title}
                      </h3>

                      <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600 sm:text-sm">
                        {subject.shortDescription ||
                          "Complete structured syllabus, key concepts, and exam-ready topic explanations."}
                      </p>
                    </div>

                    <div className="mt-6">
                      <div className="flex items-center gap-4 border-t border-slate-100 pt-3.5 text-xs font-medium text-slate-500 tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <Layers className="h-3.5 w-3.5 text-slate-400" />
                          {unitCount} {unitCount === 1 ? "Unit" : "Units"}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <BookMarked className="h-3.5 w-3.5 text-slate-400" />
                          {hasTopics
                            ? `${topicCount} ${
                                topicCount === 1 ? "Topic" : "Topics"
                              }`
                            : "Topics soon"}
                        </span>
                      </div>

                      <div
                        className={`mt-3.5 inline-flex items-center gap-1.5 text-xs font-semibold sm:text-sm ${style.cta}`}
                      >
                        {hasTopics ? "Explore Subject" : "View Syllabus"}
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* BodhSetu Companion Resources */}
        <section className="mt-16 border-t border-slate-200/80 pt-12">
          <div className="mb-7 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              More on BodhSetu
            </p>
            <h2 className="mt-1.5 text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">
              Pair these guides with notes, PYQs, and reference books
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
              Download branch-wise handwritten PDFs, check previous semester
              question papers, or read free books from the main library.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {/* Card 1: Handwritten Notes */}
            <a
              href="https://bodhsetu.in/notes"
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/85 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
                    <FileText className="h-5 w-5" />
                  </div>
                  <span className="rounded-md border border-blue-100 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                    Free &amp; HD
                  </span>
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-950">
                  Handwritten Notes
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  Clean, diagram-rich handwritten PDFs organized by course and
                  branch for fast semester exam revision.
                </p>
              </div>
              <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 group-hover:text-blue-700 sm:text-sm">
                Browse Branch Notes
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </a>

            {/* Card 2: PYQ Papers */}
            <a
              href="https://bodhsetu.in/pyq"
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/85 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50 text-emerald-600">
                    <ScrollText className="h-5 w-5" />
                  </div>
                  <span className="rounded-md border border-emerald-200/70 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                    Always Free
                  </span>
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-950">
                  PYQ Papers
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  Previous year university question papers sorted by branch,
                  semester, and exam year so you can spot repeated topics.
                </p>
              </div>
              <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 group-hover:text-emerald-800 sm:text-sm">
                Open PYQ Papers
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </a>

            {/* Card 3: Free Books Library */}
            <a
              href="https://bodhsetu.in/books"
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/85 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-200/70 bg-amber-50 text-amber-600">
                    <Library className="h-5 w-5" />
                  </div>
                  <span className="rounded-md border border-amber-200/70 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                    Free Reading
                  </span>
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-950">
                  Free Books Library
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  Reference e-books, classic Hindi &amp; English novels, and
                  self-growth titles available to read online or download.
                </p>
              </div>
              <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 group-hover:text-amber-800 sm:text-sm">
                Open Books Library
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </a>
          </div>
        </section>
      </main>

      {/* Clean Footer */}
      <footer className="mt-12 border-t border-slate-200/80 bg-white py-7">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p className="font-medium">
            © {new Date().getFullYear()}{" "}
            <a
              href="https://bodhsetu.in"
              className="font-bold text-slate-900 hover:text-blue-600 transition-colors"
            >
              BodhSetu
            </a>{" "}
            · Study Guides, Notes, PYQs &amp; Books
          </p>
          <div className="flex flex-wrap items-center gap-4 font-semibold text-slate-600">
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
    </div>
  );
}
