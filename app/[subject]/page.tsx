import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileText,
  Layers,
  Library,
  ScrollText,
} from "lucide-react";
import Navbar from "../components/Navbar";
import SubjectSwitcher, {
  type SwitcherSubject,
} from "../components/SubjectSwitcher";
import {
  getAllSubjects,
  getSubjectBySlug,
  type TopicListItem,
} from "../../sanity/lib/queries";

type Props = {
  params: Promise<{ subject: string }>;
};

function isSafeSlug(slug?: string | null): slug is string {
  return typeof slug === "string" && /^[a-z0-9-]+$/i.test(slug.trim());
}

function getSafeExternalUrl(url?: string | null, fallback = ""): string {
  if (!url) return fallback;
  const trimmed = url.trim();
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return trimmed;
  }
  return fallback;
}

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
    const normTopic = normalizeTitle(topic.title || "");
    const normSlug = normalizeTitle((topic.slug || "").replace(/-/g, " "));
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
  if (!isSafeSlug(subjectSlug)) {
    return { title: "Subject Not Found — BodhSetu Topics" };
  }

  const subject = await getSubjectBySlug(subjectSlug).catch(() => null);

  if (!subject) {
    return { title: "Subject Not Found — BodhSetu Topics" };
  }

  return {
    title:
      subject.seoTitle ||
      `${subject.title} — Syllabus, Notes & Step-by-Step Guides | BodhSetu`,
    description:
      subject.seoDescription ||
      subject.shortDescription ||
      `Learn ${subject.title} unit-by-unit with structured syllabus, clear explanations, code examples, and exam-ready questions.`,
  };
}

export default async function SubjectHubPage({ params }: Props) {
  const { subject: subjectSlug } = await params;
  if (!isSafeSlug(subjectSlug)) {
    notFound();
  }

  const [subject, rawAllSubjects] = await Promise.all([
    getSubjectBySlug(subjectSlug).catch(() => null),
    getAllSubjects().catch(() => []),
  ]);

  if (!subject) {
    notFound();
  }

  const switcherSubjects: SwitcherSubject[] = Array.isArray(rawAllSubjects)
    ? rawAllSubjects
        .filter((s) => s && isSafeSlug(s.slug))
        .map((s) => ({
          _id: String(s._id),
          title: String(s.title || "Subject"),
          slug: String(s.slug),
          branchTag: s.branchTag || undefined,
          topicCount: Number(s.topicCount) || 0,
        }))
    : [];

  const units = Array.isArray(subject.syllabusUnits)
    ? subject.syllabusUnits
    : [];
  const allTopics = Array.isArray(subject.topics)
    ? subject.topics.filter((t) => t && isSafeSlug(t.slug))
    : [];
  const matchedTopicIds = new Set<string>();

  const unitsWithRoadmap = units.map((unit) => {
    const unitNumberText = String(unit.unitNumber || "").trim();
    const unitTitleText = String(unit.unitTitle || "").trim();
    const unitKey = unitNumberText.toLowerCase();
    const unitTitleKey = unitTitleText.toLowerCase();

    const unitTaggedTopics = allTopics.filter((t) => {
      const tUnit = (t.unitName || "").trim().toLowerCase();
      return (
        (unitKey.length > 0 && (tUnit.startsWith(unitKey) || tUnit.includes(unitKey))) ||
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

    const totalCount = syllabusEntries.length + extraUnitTopics.length;
    const readyCount =
      syllabusEntries.filter((e) => Boolean(e.topic)).length +
      extraUnitTopics.length;

    return {
      ...unit,
      unitNumberText: unitNumberText || "Unit",
      unitTitleText: unitTitleText || "Syllabus Unit",
      syllabusEntries,
      extraUnitTopics,
      totalCount,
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
  const notesHref = getSafeExternalUrl(
    subject.notesUrl,
    "https://bodhsetu.in/notes"
  );
  const pyqHref = getSafeExternalUrl(
    subject.pyqUrl,
    "https://bodhsetu.in/pyq"
  );
  const bookHref = getSafeExternalUrl(
    subject.bookUrl,
    "https://bodhsetu.in/books"
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <Navbar />

      {/* Subject Header */}
      <section className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          {/* Top Breadcrumb + Multi-Subject Switcher Dropdown */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-blue-600"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Subjects
            </Link>

            <SubjectSwitcher
              subjects={switcherSubjects}
              currentSlug={subject.slug}
              currentTitle={subject.title}
            />
          </div>

          <div className="mt-5 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-md border border-blue-100 bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-blue-700">
                  {subject.branchTag || "Computer Science"}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 tabular-nums">
                  <Layers className="h-3.5 w-3.5 text-slate-400" />
                  {units.length} {units.length === 1 ? "Unit" : "Units"}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 tabular-nums">
                  <BookOpen className="h-3.5 w-3.5 text-slate-400" />
                  {allTopics.length}{" "}
                  {allTopics.length === 1 ? "Topic Ready" : "Topics Ready"}
                </span>
              </div>

              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                {subject.title}
              </h1>

              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
                {subject.shortDescription ||
                  `Unit-wise syllabus, recommended textbooks, and step-by-step explanations for ${subject.title}.`}
              </p>
            </div>

            {firstTopic && (
              <div className="shrink-0">
                <Link
                  href={`/${subject.slug}/${firstTopic.slug}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800 sm:text-sm"
                >
                  Start Reading
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 py-9 sm:px-6 lg:px-8 lg:py-10">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Left 2 Columns: Collapsible Unit-Wise Syllabus & Topics */}
          <div className="space-y-5 lg:col-span-2">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-slate-950 sm:text-xl">
                Unit-Wise Syllabus &amp; Topic Guides
              </h2>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                Click any unit header to expand or collapse, and open active
                blue links for full notes and exam questions.
              </p>
            </div>

            {unitsWithRoadmap.length === 0 && extraGroupsMap.size === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <p className="text-sm font-bold text-slate-800">
                  Syllabus units are being updated
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Add Unit 1–5 syllabus and topics from BodhSetu Studio to
                  display them here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {unitsWithRoadmap.map((unit, idx) => {
                  const pct =
                    unit.totalCount > 0
                      ? Math.round((unit.readyCount / unit.totalCount) * 100)
                      : 0;

                  return (
                    <details
                      key={unit._key || idx}
                      open
                      className="group/unit overflow-hidden rounded-2xl border border-slate-200/85 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
                    >
                      {/* Collapsible Unit Header */}
                      <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/80 px-5 py-4 transition hover:bg-slate-100/70 sm:px-6 [&::-webkit-details-marker]:hidden">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white shrink-0">
                            {unit.unitNumberText}
                          </span>
                          <h3 className="text-sm font-bold text-slate-950 sm:text-base truncate">
                            {unit.unitTitleText}
                          </h3>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <div className="hidden items-center gap-2 sm:flex">
                            <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-200">
                              <div
                                className="h-full rounded-full bg-blue-600"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                          <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 tabular-nums">
                            {unit.readyCount} / {unit.totalCount} Ready
                          </span>
                          <ChevronDown className="h-4 w-4 text-slate-400 transition-transform duration-200 group-open/unit:rotate-180" />
                        </div>
                      </summary>

                      {/* Topic Links List */}
                      <div className="divide-y divide-slate-100">
                        {unit.syllabusEntries.map((entry, eIdx) =>
                          entry.topic ? (
                            <Link
                              key={`${entry.label}-${eIdx}`}
                              href={`/${subject.slug}/${entry.topic.slug}`}
                              className="group flex items-center justify-between gap-4 px-5 py-3.5 transition hover:bg-blue-50/50 sm:px-6"
                            >
                              <div className="flex items-start gap-3 min-w-0">
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                                <div className="min-w-0">
                                  <span className="text-sm font-semibold text-blue-700 group-hover:text-blue-900 group-hover:underline">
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
                                {entry.topic.difficulty ===
                                  "Exam Important" && (
                                  <span className="hidden rounded-md border border-amber-200/80 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 sm:inline-block">
                                    Exam Important
                                  </span>
                                )}
                                <span className="hidden items-center gap-1 text-xs text-slate-400 tabular-nums sm:inline-flex">
                                  <Clock className="h-3.5 w-3.5" />
                                  {entry.topic.readTime || 5}m
                                </span>
                                <ArrowRight className="h-4 w-4 text-blue-600 transition-transform group-hover:translate-x-0.5" />
                              </div>
                            </Link>
                          ) : (
                            <div
                              key={`${entry.label}-${eIdx}`}
                              className="flex items-center justify-between gap-4 px-5 py-3 sm:px-6"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-slate-300" />
                                <span className="text-xs font-medium text-slate-600 sm:text-sm">
                                  {entry.label}
                                </span>
                              </div>
                              <span className="shrink-0 rounded-md border border-slate-200/80 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-400">
                                Upcoming
                              </span>
                            </div>
                          )
                        )}

                        {unit.extraUnitTopics.map((topic) => (
                          <Link
                            key={topic._id}
                            href={`/${subject.slug}/${topic.slug}`}
                            className="group flex items-center justify-between gap-4 px-5 py-3.5 transition hover:bg-blue-50/50 sm:px-6"
                          >
                            <div className="flex items-start gap-3 min-w-0">
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                              <div className="min-w-0">
                                <span className="text-sm font-semibold text-blue-700 group-hover:text-blue-900 group-hover:underline">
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
                              <span className="hidden items-center gap-1 text-xs text-slate-400 tabular-nums sm:inline-flex">
                                <Clock className="h-3.5 w-3.5" />
                                {topic.readTime || 5}m
                              </span>
                              <ArrowRight className="h-4 w-4 text-blue-600 transition-transform group-hover:translate-x-0.5" />
                            </div>
                          </Link>
                        ))}
                      </div>
                    </details>
                  );
                })}

                {Array.from(extraGroupsMap.entries()).map(
                  ([groupName, topics]) => (
                    <details
                      key={groupName}
                      open
                      className="group/unit overflow-hidden rounded-2xl border border-slate-200/85 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
                    >
                      <summary className="flex cursor-pointer list-none items-center justify-between border-b border-slate-100 bg-slate-50/80 px-6 py-4 transition hover:bg-slate-100/70 [&::-webkit-details-marker]:hidden">
                        <h3 className="text-sm font-bold text-slate-950 sm:text-base">
                          {groupName}
                        </h3>
                        <ChevronDown className="h-4 w-4 text-slate-400 transition-transform duration-200 group-open/unit:rotate-180" />
                      </summary>
                      <div className="divide-y divide-slate-100">
                        {topics.map((topic) => (
                          <Link
                            key={topic._id}
                            href={`/${subject.slug}/${topic.slug}`}
                            className="group flex items-center justify-between gap-4 px-6 py-3.5 transition hover:bg-blue-50/50"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                              <span className="truncate text-sm font-semibold text-blue-700 group-hover:underline">
                                {topic.title}
                              </span>
                            </div>
                            <ArrowRight className="h-4 w-4 shrink-0 text-blue-600 transition-transform group-hover:translate-x-0.5" />
                          </Link>
                        ))}
                      </div>
                    </details>
                  )
                )}
              </div>
            )}

            {/* Recommended Text & Reference Books */}
            {Array.isArray(subject.recommendedBooks) &&
              subject.recommendedBooks.length > 0 && (
                <section className="pt-4">
                  <h2 className="text-lg font-bold tracking-tight text-slate-950 sm:text-xl">
                    Recommended Textbooks &amp; References
                  </h2>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {subject.recommendedBooks.map((book, idx) => {
                      const safeBookLink = getSafeExternalUrl(book.bookLink);
                      return (
                        <div
                          key={book._key || idx}
                          className="flex flex-col justify-between rounded-2xl border border-slate-200/85 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
                        >
                          <div>
                            <span className="inline-block rounded-md border border-amber-200/80 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                              {book.bookType || "Textbook"}
                            </span>
                            <h3 className="mt-2.5 text-sm font-bold text-slate-950 leading-snug">
                              {book.bookTitle}
                            </h3>
                            {book.author && (
                              <p className="mt-1 text-xs text-slate-500">
                                {book.author}
                              </p>
                            )}
                          </div>
                          {safeBookLink && (
                            <a
                              href={safeBookLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                            >
                              Open on BodhSetu Library
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}
          </div>

          {/* Right Sidebar: Study Resources */}
          <aside className="space-y-5">
            <div className="sticky top-20 space-y-5">
              <div className="rounded-2xl border border-slate-200/85 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                  Study Resources
                </p>
                <h3 className="mt-1.5 text-base font-bold text-slate-950">
                  Revision Notes &amp; Past Papers
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Pair this syllabus with handwritten notes, previous semester
                  question papers, and reference PDFs.
                </p>

                <div className="mt-4 space-y-2.5">
                  <a
                    href={notesHref}
                    className="group flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 transition hover:border-blue-300 hover:bg-blue-50/40"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-blue-100 bg-blue-50 text-blue-600">
                        <FileText className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="block truncate text-xs font-bold text-slate-900">
                          Handwritten Notes
                        </span>
                        <span className="block truncate text-[11px] text-slate-500">
                          Free &amp; HD unit PDFs
                        </span>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-blue-600" />
                  </a>

                  <a
                    href={pyqHref}
                    className="group flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 transition hover:border-emerald-300 hover:bg-emerald-50/40"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-emerald-100 bg-emerald-50 text-emerald-600">
                        <ScrollText className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="block truncate text-xs font-bold text-slate-900">
                          PYQ Papers
                        </span>
                        <span className="block truncate text-[11px] text-slate-500">
                          Previous year exam archive
                        </span>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-emerald-600" />
                  </a>

                  <a
                    href={bookHref}
                    className="group flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 transition hover:border-amber-300 hover:bg-amber-50/40"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-amber-200/70 bg-amber-50 text-amber-600">
                        <Library className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="block truncate text-xs font-bold text-slate-900">
                          Free Books Library
                        </span>
                        <span className="block truncate text-[11px] text-slate-500">
                          Reference PDFs &amp; e-books
                        </span>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-amber-600" />
                  </a>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Clean Footer */}
      <footer className="mt-12 border-t border-slate-200/80 bg-white py-7">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p className="font-medium">
            © {new Date().getFullYear()}{" "}
            <a
              href="https://bodhsetu.in"
              className="font-bold text-slate-900 transition-colors hover:text-blue-600"
            >
              BodhSetu
            </a>{" "}
            · Study Guides, Notes, PYQs &amp; Books
          </p>
          <div className="flex flex-wrap items-center gap-4 font-semibold text-slate-600">
            <Link href="/" className="transition-colors hover:text-blue-600">
              All Subjects
            </Link>
            <a
              href="https://bodhsetu.in/notes"
              className="transition-colors hover:text-blue-600"
            >
              Notes
            </a>
            <a
              href="https://bodhsetu.in/pyq"
              className="transition-colors hover:text-blue-600"
            >
              PYQ Papers
            </a>
            <a
              href="https://bodhsetu.in/books"
              className="transition-colors hover:text-blue-600"
            >
              Free Books
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
