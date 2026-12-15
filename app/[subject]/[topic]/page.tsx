import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calculator,
  ChevronRight,
  Clock,
  FileText,
  HelpCircle,
  Library,
  Lightbulb,
  PlayCircle,
  Sparkles,
} from "lucide-react";
import Navbar from "../../components/Navbar";
import CodeBlock from "../../components/CodeBlock";
import {
  getSubjectBySlug,
  getTopicBySlug,
  type TopicListItem,
} from "../../../sanity/lib/queries";
import { urlFor } from "../../../sanity/lib/image";

type Props = {
  params: Promise<{ subject: string; topic: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { subject: subjectSlug, topic: topicSlug } = await params;
  const topic = await getTopicBySlug(subjectSlug, topicSlug);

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
      `Learn ${topic.title} in ${topic.subject.title} with clear definition, examples, code, and exam questions.`,
  };
}

const portableTextComponents: PortableTextComponents = {
  block: {
    h2: ({ children }) => (
      <h2 className="mt-8 mb-3 text-xl font-extrabold text-slate-900 sm:text-2xl">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="mt-6 mb-2.5 text-lg font-bold text-slate-900 sm:text-xl">
        {children}
      </h3>
    ),
    h4: ({ children }) => (
      <h4 className="mt-5 mb-2 text-base font-bold text-slate-800">
        {children}
      </h4>
    ),
    normal: ({ children }) => (
      <p className="mb-4 text-[15px] leading-7 text-slate-700 sm:text-base">
        {children}
      </p>
    ),
    blockquote: ({ children }) => (
      <blockquote className="my-5 border-l-4 border-blue-600 bg-blue-50/50 py-3 pr-4 pl-4 text-sm italic text-slate-700">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="mb-5 list-disc space-y-2 pl-6 text-[15px] leading-7 text-slate-700 sm:text-base">
        {children}
      </ul>
    ),
    number: ({ children }) => (
      <ol className="mb-5 list-decimal space-y-2 pl-6 text-[15px] leading-7 text-slate-700 sm:text-base">
        {children}
      </ol>
    ),
  },
  marks: {
    strong: ({ children }) => (
      <strong className="font-bold text-slate-900">{children}</strong>
    ),
    code: ({ children }) => (
      <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-semibold text-rose-600 sm:text-sm">
        {children}
      </code>
    ),
    link: ({ value, children }) => (
      <a
        href={value?.href}
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold text-blue-600 underline hover:text-blue-800"
      >
        {children}
      </a>
    ),
  },
  types: {
    image: ({ value }) => {
      if (!value?.asset) return null;
      return (
        <figure className="my-6 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={urlFor(value).width(960).url()}
            alt={value.alt || "Topic Diagram"}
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
              wrap: "border-amber-200 bg-amber-50/70",
              title: "text-amber-900",
              icon: <AlertTriangle className="h-5 w-5 text-amber-600" />,
            }
          : boxType === "formula"
            ? {
                wrap: "border-blue-200 bg-blue-50/70",
                title: "text-blue-900",
                icon: <Calculator className="h-5 w-5 text-blue-600" />,
              }
            : {
                wrap: "border-emerald-200 bg-emerald-50/70",
                title: "text-emerald-900",
                icon: <Lightbulb className="h-5 w-5 text-emerald-600" />,
              };

      return (
        <div className={`my-6 rounded-2xl border p-5 ${styles.wrap}`}>
          <div className="flex items-center gap-2.5">
            {styles.icon}
            <h4 className={`text-sm font-extrabold sm:text-base ${styles.title}`}>
              {value?.heading || "Key Note"}
            </h4>
          </div>
          {value?.body && (
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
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
      const headers: string[] = value?.headers || [];
      const rows: { _key?: string; cells?: string[] }[] = value?.rows || [];
      return (
        <div className="my-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {value?.tableTitle && (
            <div className="border-b border-slate-200 bg-slate-50 px-4 py-3 text-sm font-extrabold text-slate-900">
              {value.tableTitle}
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              {headers.length > 0 && (
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100/80 text-xs font-extrabold uppercase tracking-wider text-slate-700">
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
                  <tr key={row._key || rIdx} className="hover:bg-slate-50/70">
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

export default async function TopicReaderPage({ params }: Props) {
  const { subject: subjectSlug, topic: topicSlug } = await params;

  const [topic, subjectData] = await Promise.all([
    getTopicBySlug(subjectSlug, topicSlug),
    getSubjectBySlug(subjectSlug),
  ]);

  if (!topic || !subjectData) {
    notFound();
  }

  const allTopics = subjectData.topics || [];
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

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: topic.title,
    description: topic.quickSummary,
    author: { "@type": "Organization", name: "BodhSetu" },
    publisher: { "@type": "Organization", name: "BodhSetu" },
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      {/* Breadcrumb Bar */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-1.5 px-4 py-3 text-xs font-semibold text-slate-500 sm:px-6 lg:px-8">
          <Link href="/" className="hover:text-blue-600">
            Topics
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
          <Link href={`/${subjectData.slug}`} className="hover:text-blue-600">
            {subjectData.title}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
          <span className="truncate font-bold text-slate-800">
            {topic.title}
          </span>
        </div>
      </div>

      {/* 3-Column Layout */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Column 1: Left Syllabus & Topic Navigation */}
          <aside className="order-2 lg:order-1 lg:col-span-3">
            <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <Link
                href={`/${subjectData.slug}`}
                className="mb-3 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-blue-600 hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {subjectData.title} Syllabus
              </Link>

              <div className="space-y-4">
                {Array.from(groupedSidebar.entries()).map(
                  ([unitName, items]) => (
                    <div key={unitName}>
                      <div className="mb-1.5 px-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                        {unitName}
                      </div>
                      <ul className="space-y-1">
                        {items.map((item) => {
                          const isActive = item.slug === topic.slug;
                          return (
                            <li key={item._id}>
                              <Link
                                href={`/${subjectData.slug}/${item.slug}`}
                                className={`block rounded-xl px-3 py-2 text-xs font-semibold leading-snug transition ${
                                  isActive
                                    ? "bg-blue-600 font-bold text-white shadow-sm"
                                    : "text-slate-700 hover:bg-slate-100 hover:text-blue-700"
                                }`}
                              >
                                {item.title}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )
                )}
              </div>
            </div>
          </aside>

          {/* Column 2: Main Article Reader */}
          <main className="order-1 lg:order-2 lg:col-span-6">
            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">
                  {topic.unitName}
                </span>
                {topic.difficulty && (
                  <span
                    className={`rounded-full px-3 py-1 ${
                      topic.difficulty === "Exam Important"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    {topic.difficulty}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 text-slate-400">
                  <Clock className="h-3.5 w-3.5" />
                  {topic.readTime || 5} min read
                </span>
              </div>

              <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                {topic.title}
              </h1>

              {topic.quickSummary && (
                <div className="mt-6 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50/80 to-indigo-50/60 p-5">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-700">
                    Quick Overview
                  </span>
                  <p className="mt-1.5 text-sm font-medium leading-relaxed text-slate-800 sm:text-base">
                    {topic.quickSummary}
                  </p>
                </div>
              )}

              <div className="mt-6">
                {topic.content && topic.content.length > 0 ? (
                  <PortableText
                    value={topic.content}
                    components={portableTextComponents}
                  />
                ) : (
                  <p className="text-sm text-slate-500">
                    Detailed notes for this topic are being updated.
                  </p>
                )}
              </div>

              {topic.youtubeUrl && (
                <div className="mt-8 rounded-2xl border border-rose-200 bg-rose-50/60 p-5">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <PlayCircle className="h-7 w-7 shrink-0 text-rose-600" />
                      <div>
                        <span className="block text-sm font-extrabold text-slate-900">
                          Watch Video Explanation
                        </span>
                        <span className="block text-xs text-slate-600">
                          Visual walkthrough for better conceptual clarity
                        </span>
                      </div>
                    </div>
                    <a
                      href={topic.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-rose-700"
                    >
                      Watch Now
                    </a>
                  </div>
                </div>
              )}

              {topic.faqs && topic.faqs.length > 0 && (
                <section className="mt-10 border-t border-slate-200 pt-8">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="h-5 w-5 text-blue-600" />
                    <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                      Important Exam &amp; Viva Questions
                    </h2>
                  </div>
                  <div className="mt-4 space-y-3">
                    {topic.faqs.map((faq, idx) => (
                      <div
                        key={faq._key || idx}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                      >
                        <h3 className="text-sm font-extrabold text-slate-900">
                          Q{idx + 1}. {faq.question}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                          {faq.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              <div className="mt-10 grid gap-3 border-t border-slate-200 pt-6 sm:grid-cols-2">
                {prevTopic ? (
                  <Link
                    href={`/${subjectData.slug}/${prevTopic.slug}`}
                    className="group flex flex-col rounded-xl border border-slate-200 p-4 transition hover:border-blue-400 hover:bg-blue-50/40"
                  >
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-400 group-hover:text-blue-600">
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Previous Topic
                    </span>
                    <span className="mt-1 line-clamp-1 text-sm font-extrabold text-slate-900">
                      {prevTopic.title}
                    </span>
                  </Link>
                ) : (
                  <div />
                )}

                {nextTopic && (
                  <Link
                    href={`/${subjectData.slug}/${nextTopic.slug}`}
                    className="group flex flex-col items-end rounded-xl border border-slate-200 p-4 text-right transition hover:border-blue-400 hover:bg-blue-50/40"
                  >
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-400 group-hover:text-blue-600">
                      Next Topic
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                    <span className="mt-1 line-clamp-1 text-sm font-extrabold text-slate-900">
                      {nextTopic.title}
                    </span>
                  </Link>
                )}
              </div>
            </article>
          </main>

          {/* Column 3: Right Study Resources Sidebar */}
          <aside className="order-3 lg:col-span-3">
            <div className="sticky top-20 space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
                  <Sparkles className="h-3.5 w-3.5" />
                  BodhSetu Study Hub
                </div>
                <h3 className="mt-3 text-base font-extrabold text-slate-900">
                  Revise &amp; Practice Faster
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Access neat handwritten notes, past exam papers, and free
                  books on BodhSetu.
                </p>

                <div className="mt-4 space-y-2.5">
                  <a
                    href={subjectData.notesUrl || "https://bodhsetu.in"}
                    className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-xs font-bold text-slate-800 transition hover:border-blue-400 hover:bg-blue-50/50"
                  >
                    <span className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-blue-600" />
                      Handwritten Notes
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-slate-400" />
                  </a>

                  <a
                    href={subjectData.pyqUrl || "https://bodhsetu.in/pyq"}
                    className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-xs font-bold text-slate-800 transition hover:border-emerald-400 hover:bg-emerald-50/50"
                  >
                    <span className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-emerald-600" />
                      PYQ Papers Vault
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-slate-400" />
                  </a>

                  <a
                    href={subjectData.bookUrl || "https://bodhsetu.in"}
                    className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-xs font-bold text-slate-800 transition hover:border-purple-400 hover:bg-purple-50/50"
                  >
                    <span className="flex items-center gap-2">
                      <Library className="h-4 w-4 text-purple-600" />
                      Free Books Library
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-slate-400" />
                  </a>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}