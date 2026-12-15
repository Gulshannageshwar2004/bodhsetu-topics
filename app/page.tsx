import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  ArrowUpRight,
  BookMarked,
  FileCheck2,
  Layers,
  Library,
  ScrollText,
  Sparkles,
} from "lucide-react";
import Navbar from "./components/Navbar";
import { getAllSubjects } from "../sanity/lib/queries";

export const metadata: Metadata = {
  title: "BodhSetu Topics — Free Computer Science & Engineering Tutorials",
  description:
    "Explore structured unit-wise syllabus, step-by-step tutorials, code examples, handwritten notes, PYQs, and free books across CS, Data Science, AI, and Engineering.",
};

const COLOR_STYLES: Record<
  string,
  { bg: string; border: string; button: string }
> = {
  blue: {
    bg: "from-blue-600 to-indigo-600",
    border: "hover:border-blue-400",
    button: "text-blue-700 group-hover:text-blue-800",
  },
  green: {
    bg: "from-emerald-600 to-teal-600",
    border: "hover:border-emerald-400",
    button: "text-emerald-700 group-hover:text-emerald-800",
  },
  orange: {
    bg: "from-orange-500 to-amber-600",
    border: "hover:border-orange-400",
    button: "text-orange-700 group-hover:text-orange-800",
  },
  purple: {
    bg: "from-purple-600 to-violet-600",
    border: "hover:border-purple-400",
    button: "text-purple-700 group-hover:text-purple-800",
  },
  amber: {
    bg: "from-amber-500 to-yellow-600",
    border: "hover:border-amber-400",
    button: "text-amber-700 group-hover:text-amber-800",
  },
  rose: {
    bg: "from-rose-600 to-pink-600",
    border: "hover:border-rose-400",
    button: "text-rose-700 group-hover:text-rose-800",
  },
  teal: {
    bg: "from-teal-600 to-cyan-600",
    border: "hover:border-teal-400",
    button: "text-teal-700 group-hover:text-teal-800",
  },
};

export default async function TopicsExplorePage() {
  const subjects = await getAllSubjects();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="max-w-3xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-bold text-emerald-700">
              <Sparkles className="h-3.5 w-3.5" />
              100% Free Structured Learning Hub
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Master Every Subject,{" "}
              <span className="bg-gradient-to-r from-blue-600 to-emerald-600 bg-clip-text text-transparent">
                Topic by Topic
              </span>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              Clear explanations, complete unit-wise syllabus, code examples,
              and exam-important questions — designed for fast revision and deep
              understanding.
            </p>
          </div>
        </div>
      </section>

      {/* Explore Subject Cards Grid */}
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              Explore Subjects
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Pick a subject to view its complete syllabus, reference books, and
              step-by-step tutorials.
            </p>
          </div>
          <span className="hidden rounded-full bg-slate-200/80 px-3 py-1 text-xs font-bold text-slate-700 sm:inline-block">
            {subjects.length} {subjects.length === 1 ? "Subject" : "Subjects"} Available
          </span>
        </div>

        {subjects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-lg font-bold text-slate-800">
              No subjects published yet
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Publish your first subject from{" "}
              <Link href="/studio" className="font-bold text-blue-600 underline">
                BodhSetu Enterprise Studio
              </Link>
              .
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {subjects.map((subject) => {
              const style =
                COLOR_STYLES[subject.cardColor || "blue"] || COLOR_STYLES.blue;
              return (
                <Link
                  key={subject._id}
                  href={`/${subject.slug}`}
                  className={`group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg ${style.border}`}
                >
                  <div
                    className={`bg-gradient-to-r ${style.bg} px-6 py-5 text-white`}
                  >
                    <span className="inline-block rounded-full bg-white/20 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider backdrop-blur-sm">
                      {subject.branchTag || "Computer Science"}
                    </span>
                    <h3 className="mt-3 text-xl font-extrabold leading-snug">
                      {subject.title}
                    </h3>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <p className="line-clamp-3 text-sm leading-relaxed text-slate-600">
                      {subject.shortDescription ||
                        "Complete structured syllabus, key concepts, and exam-ready tutorials."}
                    </p>

                    <div className="mt-6">
                      <div className="flex items-center gap-4 border-t border-slate-100 pt-4 text-xs font-semibold text-slate-500">
                        <span className="flex items-center gap-1.5">
                          <Layers className="h-4 w-4 text-slate-400" />
                          {subject.unitCount || 0} Units
                        </span>
                        <span className="flex items-center gap-1.5">
                          <BookMarked className="h-4 w-4 text-slate-400" />
                          {subject.topicCount || 0} Topics
                        </span>
                      </div>

                      <div
                        className={`mt-4 inline-flex items-center gap-1.5 text-sm font-bold ${style.button}`}
                      >
                        Explore Subject
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* High-Value Ecosystem Showcase (Curiosity & Value First — No Hard-Sell) */}
        <section className="mt-20">
          <div className="mb-8 max-w-2xl">
            <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600">
              All-in-One Student Ecosystem
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Beyond Tutorials — Everything You Need to Ace Exams &amp; Grow
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Pair these step-by-step guides with neat handwritten revision
              notes, past exam papers, and our growing library of free books.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {/* Card 1: Handwritten Notes */}
            <a
              href="https://bodhsetu.in"
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-blue-400 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <FileCheck2 className="h-6 w-6" />
                  </div>
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold text-blue-700">
                    Exam Revision
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-extrabold text-slate-900">
                  Premium Handwritten Notes
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Neat, colorful handwritten notes with clean diagrams, solved
                  examples, and last-night revision sheets built for quick
                  recall.
                </p>
              </div>
              <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 group-hover:text-blue-700">
                Explore Handwritten Notes
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </a>

            {/* Card 2: PYQ Vault */}
            <a
              href="https://bodhsetu.in/pyq"
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-emerald-400 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <ScrollText className="h-6 w-6" />
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
                    Smart Practice
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-extrabold text-slate-900">
                  Previous Year Question Papers
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Analyze real university exam patterns, spot high-weightage
                  repeated questions, and test your preparation before finals.
                </p>
              </div>
              <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-emerald-600 group-hover:text-emerald-700">
                Browse PYQ Archive
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </a>

            {/* Card 3: Free Books & Novels Library */}
            <a
              href="https://bodhsetu.in"
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-purple-400 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                    <Library className="h-6 w-6" />
                  </div>
                  <span className="rounded-full bg-purple-50 px-3 py-1 text-[11px] font-bold text-purple-700">
                    Free Reading
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-extrabold text-slate-900">
                  Curated Books &amp; Novels Library
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Read classic Hindi &amp; English novels, psychology,
                  self-growth, spirituality, and reference books anytime in one
                  place.
                </p>
              </div>
              <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-purple-600 group-hover:text-purple-700">
                Open Free Books Library
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </a>
          </div>
        </section>
      </main>

      {/* Clean Footer */}
      <footer className="mt-16 border-t border-slate-200 bg-white py-8 text-center text-sm text-slate-500">
        <p>
          © {new Date().getFullYear()}{" "}
          <a
            href="https://bodhsetu.in"
            className="font-bold text-slate-800 hover:text-blue-600"
          >
            BodhSetu
          </a>{" "}
          — Free Tutorials, Handwritten Notes, PYQs &amp; Books Library.
        </p>
      </footer>
    </div>
  );
}