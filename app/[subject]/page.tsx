import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  Layers,
  Library,
  Sparkles,
} from "lucide-react";
import Navbar from "../components/Navbar";
import { getSubjectBySlug, type TopicListItem } from "../../sanity/lib/queries";

type Props = {
  params: Promise<{ subject: string }>;
};

function normalizeTitle(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\b(a|an|the|of|in|and|to|for)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function splitSyllabusItems(details?: string): string[] {
  if (!details) return [];
  return details
    .split(/,|\n|;/)
    .map((item) => item.replace(/\.+$/, "").trim())
    .filter((item) => item.length > 1);
}

function findMatchingTopic(
  syllabusLabel: string,
  candidates: TopicListItem[]
): TopicListItem | undefined {
  const normLabel = normalizeTitle(syllabusLabel);
  if (!normLabel) return undefined;

  return candidates.find((topic) => {
    const normTopic = normalizeTitle(topic.title);
    const normSlug = normalizeTitle(topic.slug.replace(/-/g, " "));
    return (
      normTopic === normLabel ||
      normSlug === normLabel ||
      normTopic.includes(normLabel) ||
      (normTopic.length > 4 && normLabel.includes(normTopic))
    );
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { subject: subjectSlug } = await params;
  const subject = await getSubjectBySlug(subjectSlug);

  if (!subject) {
    return { title: "Subject Not Found — BodhSetu Topics" };
  }

  return {
    title:
      subject.seoTitle ||
      `${subject.title} — Complete Syllabus, Notes & Step-by-Step Tutorials | BodhSetu`,
    description:
      subject.seoDescription ||
      subject.shortDescription ||
      `Learn ${subject.title} unit-by-unit with structured syllabus, clear explanations, code examples, and exam-ready questions.`,
  };
}

export default async function SubjectHubPage({ params }: Props) {
  const { subject: subjectSlug } = await params;
  const subject = await getSubjectBySlug(subjectSlug);

  if (!subject) {
    notFound();
  }

  const units = subject.syllabusUnits || [];
  const allTopics = subject.topics || [];
  const matchedTopicIds = new Set<string>();

  const unitsWithRoadmap = units.map((unit) => {
    const unitKey = unit.unitNumber.trim().toLowerCase();
    const unitTitleKey = unit.unitTitle.trim().toLowerCase();

    const unitTaggedTopics = allTopics.filter((t) => {
      const tUnit = (t.unitName || "").trim().toLowerCase();
      return (
        tUnit.startsWith(unitKey) ||
        tUnit.includes(unitKey) ||
        (unitTitleKey.length > 3 && tUnit.includes(unitTitleKey))
      );
    });

    const syllabusLabels = splitSyllabusItems(unit.syllabusDetails);

    const syllabusEntries = syllabusLabels.map((label) => {
      const matched =
        findMatchingTopic(label, unitTaggedTopics) ||
        findMatchingTopic(label, allTopics);
      if (matched) matchedTopicIds.add(matched._id);
      return { label, topic: matched };
    });

    const extraUnitTopics = unitTaggedTopics.filter((t) => {
      if (matchedTopicIds.has(t._id)) return false;
      matchedTopicIds.add(t._id);
      return true;
    });

    const readyCount =
      syllabusEntries.filter((e) => Boolean(e.topic)).length +
      extraUnitTopics.length;

    return {
      ...unit,
      syllabusEntries,
      extraUnitTopics,
      readyCount,
    };
  });

  const extraGroupsMap = new Map<string, TopicListItem[]>();
  for (const topic of allTopics) {
    if (!matchedTopicIds.has(topic._id)) {
      const groupName = topic.unitName || "Additional Topics";
      const existing = extraGroupsMap.get(groupName) || [];
      existing.push(topic);
      extraGroupsMap.set(groupName, existing);
    }
  }

  const firstTopic = allTopics[0];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      {/* Subject Header Banner */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 transition hover:text-blue-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to All Subjects
          </Link>

          <div className="mt-4 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-blue-700">
                  {subject.branchTag || "Computer Science"}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                  <Layers className="h-3.5 w-3.5 text-slate-400" />
                  {units.length} Units
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                  <BookOpen className="h-3.5 w-3.5 text-slate-400" />
                  {allTopics.length} Detailed Topics Ready
                </span>
              </div>

              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                {subject.title}
              </h1>

              <p className="mt-3 text-base leading-relaxed text-slate-600">
                {subject.shortDescription ||
                  `Complete unit-wise syllabus, recommended textbooks, and step-by-step explanations for ${subject.title}.`}
              </p>
            </div>

            {firstTopic && (
              <div className="shrink-0">
                <Link
                  href={`/${subject.slug}/${firstTopic.slug}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"
                >
                  Start Learning
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Left 2 Columns: Unit-wise Clickable Topic Links */}
          <div className="space-y-6 lg:col-span-2">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Complete Unit-Wise Syllabus &amp; Topic Links
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Click any active blue topic link to open its full explanation,
                diagrams, code, and exam questions.
              </p>
            </div>

            {unitsWithRoadmap.length === 0 && extraGroupsMap.size === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                <p className="font-bold text-slate-800">
                  Syllabus units are being updated
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Add Unit 1–5 syllabus and topics from BodhSetu Enterprise
                  Studio to display them here.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {unitsWithRoadmap.map((unit, idx) => (
                  <div
                    key={unit._key || idx}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                  >
                    {/* Unit Header */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <span className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wide text-white">
                          {unit.unitNumber}
                        </span>
                        <h3 className="text-base font-extrabold text-slate-900 sm:text-lg">
                          {unit.unitTitle}
                        </h3>
                      </div>
                      <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-slate-600 ring-1 ring-slate-200">
                        {unit.readyCount} /{" "}
                        {unit.syllabusEntries.length +
                          unit.extraUnitTopics.length}{" "}
                        Ready
                      </span>
                    </div>

                    {/* Topic Links List */}
                    <div className="divide-y divide-slate-100">
                      {unit.syllabusEntries.map((entry, eIdx) =>
                        entry.topic ? (
                          <Link
                            key={`${entry.label}-${eIdx}`}
                            href={`/${subject.slug}/${entry.topic.slug}`}
                            className="group flex items-center justify-between gap-4 px-5 py-3.5 transition hover:bg-blue-50/70 sm:px-6"
                          >
                            <div className="flex items-center gap-3">
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                              <div>
                                <span className="text-sm font-bold text-blue-700 group-hover:text-blue-900 group-hover:underline sm:text-[15px]">
                                  {entry.topic.title}
                                </span>
                                {entry.topic.quickSummary && (
                                  <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                                    {entry.topic.quickSummary}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-2.5">
                              {entry.topic.difficulty === "Exam Important" && (
                                <span className="hidden rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 sm:inline-block">
                                  Exam Important
                                </span>
                              )}
                              <span className="hidden items-center gap-1 text-xs text-slate-400 sm:inline-flex">
                                <Clock className="h-3.5 w-3.5" />
                                {entry.topic.readTime || 5}m
                              </span>
                              <ArrowRight className="h-4 w-4 text-blue-600 transition-transform group-hover:translate-x-1" />
                            </div>
                          </Link>
                        ) : (
                          <div
                            key={`${entry.label}-${eIdx}`}
                            className="flex items-center justify-between gap-4 px-5 py-3 sm:px-6"
                          >
                            <div className="flex items-center gap-3">
                              <span className="h-2 w-2 shrink-0 rounded-full bg-slate-300" />
                              <span className="text-sm font-medium text-slate-600">
                                {entry.label}
                              </span>
                            </div>
                            <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-400">
                              Coming Soon
                            </span>
                          </div>
                        )
                      )}

                      {unit.extraUnitTopics.map((topic) => (
                        <Link
                          key={topic._id}
                          href={`/${subject.slug}/${topic.slug}`}
                          className="group flex items-center justify-between gap-4 px-5 py-3.5 transition hover:bg-blue-50/70 sm:px-6"
                        >
                          <div className="flex items-center gap-3">
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                            <div>
                              <span className="text-sm font-bold text-blue-700 group-hover:text-blue-900 group-hover:underline sm:text-[15px]">
                                {topic.title}
                              </span>
                              {topic.quickSummary && (
                                <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                                  {topic.quickSummary}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-2.5">
                            <span className="hidden items-center gap-1 text-xs text-slate-400 sm:inline-flex">
                              <Clock className="h-3.5 w-3.5" />
                              {topic.readTime || 5}m
                            </span>
                            <ArrowRight className="h-4 w-4 text-blue-600 transition-transform group-hover:translate-x-1" />
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}

                {Array.from(extraGroupsMap.entries()).map(
                  ([groupName, topics]) => (
                    <div
                      key={groupName}
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                    >
                      <div className="border-b border-slate-200 bg-slate-50 px-6 py-4">
                        <h3 className="text-base font-extrabold text-slate-900">
                          {groupName}
                        </h3>
                      </div>
                      <div className="divide-y divide-slate-100">
                        {topics.map((topic) => (
                          <Link
                            key={topic._id}
                            href={`/${subject.slug}/${topic.slug}`}
                            className="group flex items-center justify-between gap-4 px-6 py-3.5 transition hover:bg-blue-50/70"
                          >
                            <div className="flex items-center gap-3">
                              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                              <span className="text-sm font-bold text-blue-700 group-hover:underline sm:text-[15px]">
                                {topic.title}
                              </span>
                            </div>
                            <ArrowRight className="h-4 w-4 text-blue-600 transition-transform group-hover:translate-x-1" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )
                )}
              </div>
            )}

            {/* Text Books & Reference Books */}
            {subject.recommendedBooks && subject.recommendedBooks.length > 0 && (
              <section className="pt-4">
                <h2 className="text-xl font-extrabold text-slate-900">
                  Recommended Text &amp; Reference Books
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {subject.recommendedBooks.map((book, idx) => (
                    <div
                      key={book._key || idx}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <div>
                        <span className="inline-block rounded-md bg-purple-50 px-2.5 py-0.5 text-[11px] font-bold text-purple-700">
                          {book.bookType || "Text Book"}
                        </span>
                        <h3 className="mt-2 text-sm font-extrabold text-slate-900">
                          {book.bookTitle}
                        </h3>
                        {book.author && (
                          <p className="mt-1 text-xs text-slate-500">
                            {book.author}
                          </p>
                        )}
                      </div>
                      {book.bookLink && (
                        <a
                          href={book.bookLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
                        >
                          Read on BodhSetu Library
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right Sidebar: Study Companion */}
          <aside className="space-y-5">
            <div className="sticky top-20 space-y-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold text-blue-700">
                  <Sparkles className="h-3.5 w-3.5" />
                  Complete Study Companion
                </div>
                <h3 className="mt-3 text-lg font-extrabold text-slate-900">
                  Prepare Faster for Exams
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Combine these tutorials with visual handwritten revision
                  notes, real exam PYQs, and free reference books.
                </p>

                <div className="mt-5 space-y-3">
                  <a
                    href={subject.notesUrl || "https://bodhsetu.in"}
                    className="flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50/60 p-3.5 transition hover:border-blue-300 hover:bg-blue-50"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-blue-600" />
                      <div>
                        <span className="block text-xs font-extrabold text-slate-900">
                          Premium Handwritten Notes
                        </span>
                        <span className="block text-[11px] text-slate-500">
                          Clean diagrams &amp; revision sheets
                        </span>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-blue-600" />
                  </a>

                  <a
                    href={subject.pyqUrl || "https://bodhsetu.in/pyq"}
                    className="flex items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50/60 p-3.5 transition hover:border-emerald-300 hover:bg-emerald-50"
                  >
                    <div className="flex items-center gap-3">
                      <BookOpen className="h-5 w-5 text-emerald-600" />
                      <div>
                        <span className="block text-xs font-extrabold text-slate-900">
                          Previous Year Papers (PYQ)
                        </span>
                        <span className="block text-[11px] text-slate-500">
                          Repeated exam questions archive
                        </span>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-emerald-600" />
                  </a>

                  <a
                    href={subject.bookUrl || "https://bodhsetu.in"}
                    className="flex items-center justify-between rounded-xl border border-purple-100 bg-purple-50/60 p-3.5 transition hover:border-purple-300 hover:bg-purple-50"
                  >
                    <div className="flex items-center gap-3">
                      <Library className="h-5 w-5 text-purple-600" />
                      <div>
                        <span className="block text-xs font-extrabold text-slate-900">
                          Free Books &amp; Novels Library
                        </span>
                        <span className="block text-[11px] text-slate-500">
                          Read books &amp; classics online
                        </span>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-purple-600" />
                  </a>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}