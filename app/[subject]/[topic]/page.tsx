import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calculator,
  ChevronDown,
  ChevronRight,
  Clock,
  FileText,
  HelpCircle,
  Library,
  Lightbulb,
  PlayCircle,
  ScrollText,
} from "lucide-react";
import Navbar from "../../components/Navbar";
import CodeBlock from "../../components/CodeBlock";
import SubjectSwitcher, {
  type SwitcherSubject,
} from "../../components/SubjectSwitcher";
import {
  getAllSubjects,
  getSubjectBySlug,
  getTopicBySlug,
  type TopicListItem,
} from "../../../sanity/lib/queries";
import { urlFor } from "../../../sanity/lib/image";

type Props = {
  params: Promise<{ subject: string; topic: string }>;
};

interface SubjectTheme {
  topBar: string;
  badge: string;
  activeNav: string;
  hoverNav: string;
  overviewWrap: string;
  overviewLabel: string;
  blockquote: string;
  link: string;
  iconAccent: string;
  navHoverBorder: string;
  navHoverText: string;
}

const SUBJECT_THEMES: Record<string, SubjectTheme> = {
  blue: {
    topBar: "bg-blue-600",
    badge: "border-blue-100 bg-blue-50 text-blue-700",
    activeNav: "bg-blue-600 text-white shadow-sm",
    hoverNav: "hover:bg-blue-50/70 hover:text-blue-700",
    overviewWrap: "border-l-blue-600 border-slate-200/80 bg-blue-50/40",
    overviewLabel: "text-blue-700",
    blockquote: "border-blue-600 bg-blue-50/40",
    link: "text-blue-600 hover:text-blue-800",
    iconAccent: "text-blue-600",
    navHoverBorder: "hover:border-blue-300 hover:bg-blue-50/35",
    navHoverText: "group-hover:text-blue-700",
  },
  green: {
    topBar: "bg-emerald-600",
    badge: "border-emerald-200/70 bg-emerald-50 text-emerald-700",
    activeNav: "bg-emerald-600 text-white shadow-sm",
    hoverNav: "hover:bg-emerald-50/70 hover:text-emerald-700",
    overviewWrap: "border-l-emerald-600 border-slate-200/80 bg-emerald-50/40",
    overviewLabel: "text-emerald-700",
    blockquote: "border-emerald-600 bg-emerald-50/40",
    link: "text-emerald-700 hover:text-emerald-900",
    iconAccent: "text-emerald-600",
    navHoverBorder: "hover:border-emerald-300 hover:bg-emerald-50/35",
    navHoverText: "group-hover:text-emerald-700",
  },
  amber: {
    topBar: "bg-amber-500",
    badge: "border-amber-200/80 bg-amber-50 text-amber-800",
    activeNav: "bg-amber-600 text-white shadow-sm",
    hoverNav: "hover:bg-amber-50/70 hover:text-amber-800",
    overviewWrap: "border-l-amber-500 border-slate-200/80 bg-amber-50/45",
    overviewLabel: "text-amber-800",
    blockquote: "border-amber-500 bg-amber-50/45",
    link: "text-amber-700 hover:text-amber-900",
    iconAccent: "text-amber-600",
    navHoverBorder: "hover:border-amber-300 hover:bg-amber-50/35",
    navHoverText: "group-hover:text-amber-700",
  },
  teal: {
    topBar: "bg-teal-600",
    badge: "border-teal-200/70 bg-teal-50 text-teal-700",
    activeNav: "bg-teal-600 text-white shadow-sm",
    hoverNav: "hover:bg-teal-50/70 hover:text-teal-700",
    overviewWrap: "border-l-teal-600 border-slate-200/80 bg-teal-50/40",
    overviewLabel: "text-teal-700",
    blockquote: "border-teal-600 bg-teal-50/40",
    link: "text-teal-700 hover:text-teal-900",
    iconAccent: "text-teal-600",
    navHoverBorder: "hover:border-teal-300 hover:bg-teal-50/35",
    navHoverText: "group-hover:text-teal-700",
  },
  rose: {
    topBar: "bg-rose-600",
    badge: "border-rose-200/70 bg-rose-50 text-rose-700",
    activeNav: "bg-rose-600 text-white shadow-sm",
    hoverNav: "hover:bg-rose-50/70 hover:text-rose-700",
    overviewWrap: "border-l-rose-600 border-slate-200/80 bg-rose-50/40",
    overviewLabel: "text-rose-700",
    blockquote: "border-rose-600 bg-rose-50/40",
    link: "text-rose-700 hover:text-rose-900",
    iconAccent: "text-rose-600",
    navHoverBorder: "hover:border-rose-300 hover:bg-rose-50/35",
    navHoverText: "group-hover:text-rose-700",
  },
  orange: {
    topBar: "bg-orange-600",
    badge: "border-orange-200/80 bg-orange-50 text-orange-800",
    activeNav: "bg-orange-600 text-white shadow-sm",
    hoverNav: "hover:bg-orange-50/70 hover:text-orange-800",
    overviewWrap: "border-l-orange-600 border-slate-200/80 bg-orange-50/40",
    overviewLabel: "text-orange-800",
    blockquote: "border-orange-600 bg-orange-50/40",
    link: "text-orange-700 hover:text-orange-900",
    iconAccent: "text-orange-600",
    navHoverBorder: "hover:border-orange-300 hover:bg-orange-50/35",
    navHoverText: "group-hover:text-orange-700",
  },
  sky: {
    topBar: "bg-sky-600",
    badge: "border-sky-200/80 bg-sky-50 text-sky-700",
    activeNav: "bg-sky-600 text-white shadow-sm",
    hoverNav: "hover:bg-sky-50/70 hover:text-sky-700",
    overviewWrap: "border-l-sky-600 border-slate-200/80 bg-sky-50/40",
    overviewLabel: "text-sky-700",
    blockquote: "border-sky-600 bg-sky-50/40",
    link: "text-sky-700 hover:text-sky-900",
    iconAccent: "text-sky-600",
    navHoverBorder: "hover:border-sky-300 hover:bg-sky-50/35",
    navHoverText: "group-hover:text-sky-700",
  },
  slate: {
    topBar: "bg-slate-800",
    badge: "border-slate-200 bg-slate-100 text-slate-700",
    activeNav: "bg-slate-900 text-white shadow-sm",
    hoverNav: "hover:bg-slate-100 hover:text-slate-950",
    overviewWrap: "border-l-slate-800 border-slate-200/80 bg-slate-100/60",
    overviewLabel: "text-slate-700",
    blockquote: "border-slate-700 bg-slate-100/60",
    link: "text-blue-600 hover:text-blue-800",
    iconAccent: "text-slate-700",
    navHoverBorder: "hover:border-slate-400 hover:bg-slate-50",
    navHoverText: "group-hover:text-slate-950",
  },
};

const DISTINCT_THEME_ORDER = [
  "blue",
  "teal",
  "amber",
  "rose",
  "green",
  "orange",
  "sky",
  "slate",
] as const;

function resolveSubjectTheme(
  slug: string,
  cardColor?: string | null,
  subjectIndex = -1
): SubjectTheme {
  const normalizedColor = String(cardColor || "").trim().toLowerCase();

  // Map Sanity's "purple" to refined Slate Ink (keeps it distinct without AI neon purple)
  if (normalizedColor === "purple") {
    return SUBJECT_THEMES.slate;
  }
  if (normalizedColor && SUBJECT_THEMES[normalizedColor]) {
    return SUBJECT_THEMES[normalizedColor];
  }

  // Fallback: assign a distinct theme per subject position or deterministic slug hash
  if (subjectIndex >= 0) {
    const key = DISTINCT_THEME_ORDER[subjectIndex % DISTINCT_THEME_ORDER.length];
    return SUBJECT_THEMES[key];
  }

  let hash = 0;
  for (let i = 0; i < slug.length; i++) {
    hash = (hash * 31 + slug.charCodeAt(i)) >>> 0;
  }
  const key = DISTINCT_THEME_ORDER[hash % DISTINCT_THEME_ORDER.length];
  return SUBJECT_THEMES[key];
}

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

function getSafePortableHref(href?: string | null): string | null {
  if (!href) return null;
  const trimmed = href.trim();
  if (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("mailto:") ||
    (trimmed.startsWith("/") && !trimmed.startsWith("//"))
  ) {
    return trimmed;
  }
  return null;
}

function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function createPortableTextComponents(
  theme: SubjectTheme
): PortableTextComponents {
  return {
    block: {
      h2: ({ children }) => (
        <h2 className="mt-9 mb-3 border-b border-slate-100 pb-2 text-lg font-extrabold tracking-tight text-slate-950 sm:text-xl">
          {children}
        </h2>
      ),
      h3: ({ children }) => (
        <h3 className="mt-6 mb-2.5 text-base font-bold text-slate-900 sm:text-lg">
          {children}
        </h3>
      ),
      h4: ({ children }) => (
        <h4 className="mt-5 mb-2 text-sm font-bold text-slate-800 sm:text-base">
          {children}
        </h4>
      ),
      normal: ({ children }) => (
        <p className="mb-4 text-[15px] leading-[1.75] text-slate-700 sm:text-[15.5px]">
          {children}
        </p>
      ),
      blockquote: ({ children }) => (
        <blockquote
          className={`my-5 rounded-r-xl border-l-4 py-3 pr-4 pl-4 text-sm italic text-slate-700 ${theme.blockquote}`}
        >
          {children}
        </blockquote>
      ),
    },
    list: {
      bullet: ({ children }) => (
        <ul className="mb-5 list-disc space-y-2 pl-5 text-[15px] leading-[1.75] text-slate-700 marker:text-slate-400 sm:text-[15.5px]">
          {children}
        </ul>
      ),
      number: ({ children }) => (
        <ol className="mb-5 list-decimal space-y-2 pl-5 text-[15px] leading-[1.75] text-slate-700 marker:font-semibold marker:text-slate-500 sm:text-[15.5px]">
          {children}
        </ol>
      ),
    },
    marks: {
      strong: ({ children }) => (
        <strong className="font-bold text-slate-950">{children}</strong>
      ),
      code: ({ children }) => (
        <code className="rounded-md border border-slate-200/80 bg-slate-100 px-1.5 py-0.5 font-mono text-[12.5px] font-semibold text-slate-800">
          {children}
        </code>
      ),
      link: ({ value, children }) => {
        const safeHref = getSafePortableHref(value?.href);
        if (!safeHref) {
          return <span className="font-semibold text-slate-800">{children}</span>;
        }
        const isExternal =
          safeHref.startsWith("http://") || safeHref.startsWith("https://");
        return (
          <a
            href={safeHref}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            className={`font-semibold underline underline-offset-2 transition ${theme.link}`}
          >
            {children}
          </a>
        );
      },
    },
    types: {
      image: ({ value }) => {
        if (!value?.asset) return null;
        return (
          <figure className="my-6 overflow-hidden rounded-2xl border border-slate-200/85 bg-slate-50/70 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={urlFor(value).width(960).url()}
              alt={value.alt || "Topic Diagram"}
              loading="lazy"
              className="mx-auto max-h-[460px] rounded-xl object-contain"
            />
            {value.alt && (
              <figcaption className="mt-2.5 text-center text-xs font-medium text-slate-500">
                {value.alt}
              </figcaption>
            )}
          </figure>
        );
      },
      calloutBox: ({ value }) => {
        const boxType = value?.boxType || "tip";
        const styles =
          boxType === "warning"
            ? {
                wrap: "border-amber-200/90 bg-amber-50/60",
                title: "text-amber-950",
                icon: <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />,
              }
            : boxType === "formula"
              ? {
                  wrap: "border-blue-200/80 bg-blue-50/55",
                  title: "text-blue-950",
                  icon: <Calculator className="h-4 w-4 text-blue-600 shrink-0" />,
                }
              : {
                  wrap: "border-emerald-200/80 bg-emerald-50/55",
                  title: "text-emerald-950",
                  icon: <Lightbulb className="h-4 w-4 text-emerald-600 shrink-0" />,
                };

        return (
          <div className={`my-6 rounded-2xl border p-4 sm:p-5 ${styles.wrap}`}>
            <div className="flex items-center gap-2">
              {styles.icon}
              <h4 className={`text-sm font-bold sm:text-[15px] ${styles.title}`}>
                {value?.heading || "Key Note"}
              </h4>
            </div>
            {value?.body && (
              <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-slate-700 sm:text-sm">
                {value.body}
              </p>
            )}
          </div>
        );
      },
      codeBlock: ({ value }) => {
        if (!value?.code) return null;
        return (
          <CodeBlock
            language={value.language}
            filename={value.filename}
            code={value.code}
          />
        );
      },
      comparisonTable: ({ value }) => {
        const headers: string[] = Array.isArray(value?.headers)
          ? value.headers
          : [];
        const rows: { _key?: string; cells?: string[] }[] = Array.isArray(
          value?.rows
        )
          ? value.rows
          : [];
        return (
          <div className="my-6 overflow-hidden rounded-2xl border border-slate-200/85 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            {value?.tableTitle && (
              <div className="border-b border-slate-200/80 bg-slate-50/80 px-4 py-3 text-xs font-bold text-slate-900 sm:text-sm">
                {value.tableTitle}
              </div>
            )}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                {headers.length > 0 && (
                  <thead>
                    <tr className="border-b border-slate-200/80 bg-slate-50/60 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                      {headers.map((h, i) => (
                        <th key={i} className="px-4 py-3">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                )}
                <tbody className="divide-y divide-slate-100">
                  {rows.map((row, rIdx) => (
                    <tr
                      key={row._key || rIdx}
                      className="transition hover:bg-slate-50/70"
                    >
                      {(row.cells || []).map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className="px-4 py-3 text-xs text-slate-700 sm:text-sm"
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      },
    },
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { subject: subjectSlug, topic: topicSlug } = await params;
  if (!isSafeSlug(subjectSlug) || !isSafeSlug(topicSlug)) {
    return { title: "Topic Not Found — BodhSetu Topics" };
  }

  const topic = await getTopicBySlug(subjectSlug, topicSlug).catch(() => null);

  if (!topic) {
    return { title: "Topic Not Found — BodhSetu Topics" };
  }

  return {
    title:
      topic.seoTitle ||
      `${topic.title} — ${topic.subject.title} | BodhSetu Topics`,
    description:
      topic.seoDescription ||
      topic.quickSummary ||
      `Learn ${topic.title} in ${topic.subject.title} with clear definitions, examples, code, and exam questions.`,
  };
}

export default async function TopicReaderPage({ params }: Props) {
  const { subject: subjectSlug, topic: topicSlug } = await params;
  if (!isSafeSlug(subjectSlug) || !isSafeSlug(topicSlug)) {
    notFound();
  }

  const [topic, subjectData, rawAllSubjects] = await Promise.all([
    getTopicBySlug(subjectSlug, topicSlug).catch(() => null),
    getSubjectBySlug(subjectSlug).catch(() => null),
    getAllSubjects().catch(() => []),
  ]);

  if (!topic || !subjectData) {
    notFound();
  }

  const validAllSubjects = Array.isArray(rawAllSubjects)
    ? rawAllSubjects.filter((s) => s && isSafeSlug(s.slug))
    : [];

  const switcherSubjects: SwitcherSubject[] = validAllSubjects.map((s) => ({
    _id: String(s._id),
    title: String(s.title || "Subject"),
    slug: String(s.slug),
    branchTag: s.branchTag || undefined,
    topicCount: Number(s.topicCount) || 0,
  }));

  const currentSubjectIdx = validAllSubjects.findIndex(
    (s) => s.slug === subjectData.slug
  );
  const currentSubjectMeta =
    currentSubjectIdx >= 0 ? validAllSubjects[currentSubjectIdx] : null;

  const theme = resolveSubjectTheme(
    subjectData.slug,
    currentSubjectMeta?.cardColor,
    currentSubjectIdx
  );
  const portableComponents = createPortableTextComponents(theme);

  const allTopics = Array.isArray(subjectData.topics)
    ? subjectData.topics.filter((t) => t && isSafeSlug(t.slug))
    : [];
  const currentIndex = allTopics.findIndex((t) => t.slug === topic.slug);
  const prevTopic = currentIndex > 0 ? allTopics[currentIndex - 1] : null;
  const nextTopic =
    currentIndex >= 0 && currentIndex < allTopics.length - 1
      ? allTopics[currentIndex + 1]
      : null;

  const groupedSidebar = new Map<string, TopicListItem[]>();
  for (const item of allTopics) {
    const unit = item.unitName || "Topics";
    const list = groupedSidebar.get(unit) || [];
    list.push(item);
    groupedSidebar.set(unit, list);
  }

  const safeYoutubeUrl = getSafeExternalUrl(topic.youtubeUrl);
  const notesHref = getSafeExternalUrl(
    subjectData.notesUrl,
    "https://bodhsetu.in/notes"
  );
  const pyqHref = getSafeExternalUrl(
    subjectData.pyqUrl,
    "https://bodhsetu.in/pyq"
  );
  const bookHref = getSafeExternalUrl(
    subjectData.bookUrl,
    "https://bodhsetu.in/books"
  );

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: topic.title,
    description: topic.quickSummary || `${topic.title} — ${subjectData.title}`,
    author: { "@type": "Organization", name: "BodhSetu" },
    publisher: { "@type": "Organization", name: "BodhSetu" },
  };

  const faqList = Array.isArray(topic.faqs) ? topic.faqs : [];
  const faqJsonLd =
    faqList.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqList.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: f.answer,
            },
          })),
        }
      : null;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <Navbar />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(articleJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }}
        />
      )}

      {/* Breadcrumb + Multi-Subject Switcher Bar */}
      <div className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500"
          >
            <Link href="/" className="transition hover:text-slate-900">
              Subjects
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <Link
              href={`/${subjectData.slug}`}
              className={`transition hover:underline ${theme.iconAccent} font-semibold`}
            >
              {subjectData.title}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate font-semibold text-slate-900">
              {topic.title}
            </span>
          </nav>

          <SubjectSwitcher
            subjects={switcherSubjects}
            currentSlug={subjectData.slug}
            currentTitle={subjectData.title}
          />
        </div>
      </div>

      {/* 3-Column Editorial Reader Layout */}
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8 lg:py-8">
        <div className="grid gap-7 lg:grid-cols-12">
          {/* Column 1: Left Collapsible Syllabus & Topic Navigation */}
          <aside className="order-2 lg:order-1 lg:col-span-3">
            <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto rounded-2xl border border-slate-200/85 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <div className="mb-3.5 flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <Link
                  href={`/${subjectData.slug}`}
                  className={`inline-flex items-center gap-1.5 text-xs font-bold transition hover:underline ${theme.iconAccent}`}
                >
                  <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{subjectData.title}</span>
                </Link>
                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 tabular-nums shrink-0">
                  {allTopics.length}
                </span>
              </div>

              <div className="space-y-3">
                {Array.from(groupedSidebar.entries()).map(
                  ([unitName, items]) => (
                    <details key={unitName} open className="group/sec">
                      <summary className="mb-1.5 flex cursor-pointer list-none items-center justify-between px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 transition hover:text-slate-700 [&::-webkit-details-marker]:hidden">
                        <span className="truncate">{unitName}</span>
                        <ChevronDown className="h-3.5 w-3.5 shrink-0 transition-transform group-open/sec:rotate-180" />
                      </summary>
                      <ul className="space-y-0.5">
                        {items.map((item) => {
                          const isActive = item.slug === topic.slug;
                          return (
                            <li key={item._id}>
                              <Link
                                href={`/${subjectData.slug}/${item.slug}`}
                                aria-current={isActive ? "page" : undefined}
                                className={`block rounded-xl px-3 py-2 text-xs leading-snug transition ${
                                  isActive
                                    ? `${theme.activeNav} font-semibold`
                                    : `font-medium text-slate-700 ${theme.hoverNav}`
                                }`}
                              >
                                {item.title}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </details>
                  )
                )}
              </div>
            </div>
          </aside>

          {/* Column 2: Main Article Reader */}
          <main className="order-1 lg:order-2 lg:col-span-6">
            <article className="overflow-hidden rounded-2xl border border-slate-200/85 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
              {/* Subject-Specific Signature Top Bar */}
              <div className={`h-1 w-full ${theme.topBar}`} />

              <div className="p-5 sm:p-8">
                {/* Metadata Row */}
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                  <span
                    className={`rounded-md border px-2.5 py-0.5 text-[11px] font-bold ${theme.badge}`}
                  >
                    {subjectData.title}
                  </span>
                  {topic.unitName && (
                    <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                      {topic.unitName}
                    </span>
                  )}
                  {topic.difficulty && (
                    <span
                      className={`rounded-md border px-2.5 py-0.5 text-[11px] font-semibold ${
                        topic.difficulty === "Exam Important"
                          ? "border-amber-200/80 bg-amber-50 text-amber-800"
                          : "border-emerald-200/70 bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {topic.difficulty}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 tabular-nums">
                    <Clock className="h-3.5 w-3.5" />
                    {topic.readTime || 5} min read
                  </span>
                </div>

                <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl sm:leading-[1.2]">
                  {topic.title}
                </h1>

                {topic.quickSummary && (
                  <div
                    className={`mt-5 rounded-xl border border-l-4 p-4 sm:p-5 ${theme.overviewWrap}`}
                  >
                    <span
                      className={`text-[11px] font-bold uppercase tracking-wider ${theme.overviewLabel}`}
                    >
                      Quick Overview
                    </span>
                    <p className="mt-1.5 text-sm font-medium leading-relaxed text-slate-800">
                      {topic.quickSummary}
                    </p>
                  </div>
                )}

                {/* Article Body */}
                <div className="mt-6">
                  {topic.content && topic.content.length > 0 ? (
                    <PortableText
                      value={topic.content}
                      components={portableComponents}
                    />
                  ) : (
                    <p className="text-sm text-slate-500">
                      Detailed notes for this topic are being updated.
                    </p>
                  )}
                </div>

                {/* Optional Video Walkthrough */}
                {safeYoutubeUrl && (
                  <div className="mt-8 rounded-2xl border border-rose-200/80 bg-rose-50/50 p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-200/70 bg-white text-rose-600">
                          <PlayCircle className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <span className="block text-sm font-bold text-slate-950">
                            Watch Video Explanation
                          </span>
                          <span className="block text-xs text-slate-600">
                            Visual walkthrough for faster revision
                          </span>
                        </div>
                      </div>
                      <a
                        href={safeYoutubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-700"
                      >
                        Watch Now
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                )}

                {/* Important Exam & Viva Questions (Interactive Accordions) */}
                {faqList.length > 0 && (
                  <section className="mt-10 border-t border-slate-200/80 pt-7">
                    <div className="flex items-center gap-2">
                      <HelpCircle className={`h-5 w-5 ${theme.iconAccent}`} />
                      <h2 className="text-base font-bold tracking-tight text-slate-950 sm:text-lg">
                        Important Exam &amp; Viva Questions
                      </h2>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Click any question to show or hide the exam-ready answer.
                    </p>

                    <div className="mt-4 space-y-2.5">
                      {faqList.map((faq, idx) => (
                        <details
                          key={faq._key || idx}
                          open={idx < 2}
                          className="group/faq rounded-xl border border-slate-200/85 bg-slate-50/60 transition open:bg-white"
                        >
                          <summary className="flex cursor-pointer list-none items-start justify-between gap-3 p-4 text-xs font-bold text-slate-900 sm:text-sm [&::-webkit-details-marker]:hidden">
                            <span>
                              <span className="mr-1.5 text-slate-400 tabular-nums">
                                Q{idx + 1}.
                              </span>
                              {faq.question}
                            </span>
                            <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 transition-transform group-open/faq:rotate-180" />
                          </summary>
                          <div className="border-t border-slate-100 px-4 pb-4 pt-3 text-xs leading-relaxed text-slate-600 sm:text-sm">
                            {faq.answer}
                          </div>
                        </details>
                      ))}
                    </div>
                  </section>
                )}

                {/* Previous / Next Topic Navigation */}
                {(prevTopic || nextTopic) && (
                  <div className="mt-10 grid gap-3 border-t border-slate-200/80 pt-6 sm:grid-cols-2">
                    {prevTopic ? (
                      <Link
                        href={`/${subjectData.slug}/${prevTopic.slug}`}
                        className={`group flex flex-col rounded-xl border border-slate-200/90 p-4 transition ${theme.navHoverBorder}`}
                      >
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 ${theme.navHoverText}`}
                        >
                          <ArrowLeft className="h-3.5 w-3.5" />
                          Previous Topic
                        </span>
                        <span className="mt-1 line-clamp-1 text-sm font-bold text-slate-900">
                          {prevTopic.title}
                        </span>
                      </Link>
                    ) : (
                      <div />
                    )}

                    {nextTopic && (
                      <Link
                        href={`/${subjectData.slug}/${nextTopic.slug}`}
                        className={`group flex flex-col items-end rounded-xl border border-slate-200/90 p-4 text-right transition ${theme.navHoverBorder}`}
                      >
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 ${theme.navHoverText}`}
                        >
                          Next Topic
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                        <span className="mt-1 line-clamp-1 text-sm font-bold text-slate-900">
                          {nextTopic.title}
                        </span>
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </article>
          </main>

          {/* Column 3: Right Study Resources Sidebar */}
          <aside className="order-3 lg:col-span-3">
            <div className="sticky top-20 space-y-4">
              <div className="rounded-2xl border border-slate-200/85 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Study Resources
                </p>
                <h3 className="mt-1.5 text-sm font-bold text-slate-950 sm:text-base">
                  Revise &amp; Practice Faster
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Download neat handwritten PDFs, check past papers, or read
                  reference books on BodhSetu.
                </p>

                <div className="mt-4 space-y-2.5">
                  <a
                    href={notesHref}
                    className="group flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs font-semibold text-slate-800 transition hover:border-blue-300 hover:bg-blue-50/40"
                  >
                    <span className="flex items-center gap-2.5">
                      <FileText className="h-4 w-4 text-blue-600 shrink-0" />
                      Handwritten Notes
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:text-blue-600" />
                  </a>

                  <a
                    href={pyqHref}
                    className="group flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs font-semibold text-slate-800 transition hover:border-emerald-300 hover:bg-emerald-50/40"
                  >
                    <span className="flex items-center gap-2.5">
                      <ScrollText className="h-4 w-4 text-emerald-600 shrink-0" />
                      PYQ Papers
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:text-emerald-600" />
                  </a>

                  <a
                    href={bookHref}
                    className="group flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs font-semibold text-slate-800 transition hover:border-amber-300 hover:bg-amber-50/40"
                  >
                    <span className="flex items-center gap-2.5">
                      <Library className="h-4 w-4 text-amber-600 shrink-0" />
                      Free Books Library
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:text-amber-600" />
                  </a>
                </div>
              </div>

              {/* Back to Complete Syllabus Card */}
              <Link
                href={`/${subjectData.slug}`}
                className="group flex items-center justify-between rounded-2xl border border-slate-200/85 bg-white px-4 py-3.5 text-xs font-semibold text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition hover:border-slate-300 hover:text-slate-950"
              >
                <span>View full {subjectData.title} syllabus</span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-slate-900" />
              </Link>
            </div>
          </aside>
        </div>
      </div>

      {/* Clean Footer */}
      <footer className="mt-10 border-t border-slate-200/80 bg-white py-7">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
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
