import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Clock, Layers } from "lucide-react";
import Navbar from "../../components/Navbar";
import TiptapRenderer, { type TiptapNode } from "../../components/TiptapRenderer";
import ArticleAuthorStrip, {
  type PublicAuthor,
} from "../../components/ArticleAuthorStrip";

const API_BASE = "https://api.bodhsetu.in";

interface PublishedGuideDetail {
  id: number;
  title: string;
  slug: string;
  summary: string;
  department_slug: string;
  subject_slug: string;
  subject_title: string;
  unit_number: number;
  difficulty: string;
  reading_time_mins: number;
  views_count: number;
  helpful_count: number;
  published_at: string | null;
  author: PublicAuthor | null;
  content_json: TiptapNode;
}

const DIFFICULTY_STYLES: Record<string, string> = {
  Beginner: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
  Intermediate: "bg-amber-50 text-amber-800 border-amber-200/80",
  Advanced: "bg-rose-50 text-rose-700 border-rose-200/70",
};

async function fetchGuide(slug: string): Promise<PublishedGuideDetail | null> {
  const clean = slug.trim().toLowerCase();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(clean)) return null;

  try {
    const res = await fetch(
      `${API_BASE}/api/topics/articles/${encodeURIComponent(clean)}`,
      { cache: "no-store" }
    );
    if (!res.ok) return null;
    return (await res.json()) as PublishedGuideDetail;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = await fetchGuide(slug);
  if (!guide) return { title: "Guide Not Found" };

  return {
    title: `${guide.title} — ${guide.subject_title}`,
    description:
      guide.summary ||
      `${guide.title} explained clearly with examples on BodhSetu Topics.`,
  };
}

export default async function CreatorGuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = await fetchGuide(slug);
  if (!guide) notFound();

  const diffClass =
    DIFFICULTY_STYLES[guide.difficulty] || DIFFICULTY_STYLES.Beginner;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-4xl px-3.5 py-5 sm:px-6 sm:py-8 lg:px-8">
        <div className="mb-4 flex items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-slate-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Subjects
          </Link>

          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
            <Layers className="h-3.5 w-3.5 text-blue-600" />
            {guide.subject_title} · Unit {guide.unit_number}
          </span>
        </div>

        <article className="rounded-2xl border border-slate-200/85 bg-white p-4 sm:p-7 lg:p-9 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          {/* Meta Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${diffClass}`}
            >
              {guide.difficulty}
            </span>
            <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-600 tabular-nums">
              <Clock className="h-3 w-3 text-slate-400" />
              {guide.reading_time_mins} min read
            </span>
          </div>

          <h1 className="mt-3 text-xl font-extrabold tracking-tight text-slate-950 leading-snug sm:text-3xl">
            {guide.title}
          </h1>

          {guide.summary && (
            <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
              {guide.summary}
            </p>
          )}

          {/* YouTube-Style Creator Strip + 15-Second Verified View Tracker */}
          {guide.author && (
            <ArticleAuthorStrip
              slug={guide.slug}
              title={guide.title}
              author={guide.author}
              initialViews={guide.views_count}
              initialHelpful={guide.helpful_count}
            />
          )}

          {/* Safe JSON AST Article Body */}
          <div className="mt-6">
            <TiptapRenderer content={guide.content_json} />
          </div>
        </article>
      </main>
    </div>
  );
}