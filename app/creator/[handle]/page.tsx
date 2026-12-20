import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Calendar,
  Clock,
  ExternalLink,
  Eye,
  GraduationCap,
  Layers,
  ThumbsUp,
} from "lucide-react";
import Navbar from "../../components/Navbar";

const API_BASE = "https://api.bodhsetu.in";

interface CreatorProfileResponse {
  creator: {
    handle: string;
    display_name: string;
    avatar_url?: string | null;
    banner_color: string;
    bio: string;
    college: string;
    expertise: string;
    social_links: Record<string, string>;
    is_verified: boolean;
    joined_at: string;
  };
  stats: {
    published_guides: number;
    total_reads: number;
    total_helpful: number;
  };
  articles: {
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
  }[];
}

const BANNER_THEMES: Record<string, string> = {
  slate: "bg-slate-900",
  blue: "bg-blue-900",
  teal: "bg-teal-900",
  emerald: "bg-emerald-900",
  amber: "bg-amber-900",
  indigo: "bg-indigo-950",
};

const DIFFICULTY_STYLES: Record<string, string> = {
  Beginner: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
  Intermediate: "bg-amber-50 text-amber-800 border-amber-200/80",
  Advanced: "bg-rose-50 text-rose-700 border-rose-200/70",
};

async function fetchCreatorProfile(
  handle: string
): Promise<CreatorProfileResponse | null> {
  const clean = handle.trim().toLowerCase().replace(/^@/, "");
  if (!/^[a-z0-9_]{3,28}$/.test(clean)) return null;

  try {
    const res = await fetch(
      `${API_BASE}/api/creators/public/${encodeURIComponent(clean)}`,
      { cache: "no-store" }
    );
    if (!res.ok) return null;
    return (await res.json()) as CreatorProfileResponse;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const { handle } = await params;
  const data = await fetchCreatorProfile(handle);
  if (!data) {
    return { title: "Creator Not Found" };
  }
  return {
    title: `${data.creator.display_name} (@${data.creator.handle})`,
    description:
      data.creator.bio ||
      `Read engineering & computer science study guides by ${data.creator.display_name} on BodhSetu Topics.`,
  };
}

export default async function PublicCreatorProfilePage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const data = await fetchCreatorProfile(handle);
  if (!data) notFound();

  const { creator, stats, articles } = data;
  const bannerBg = BANNER_THEMES[creator.banner_color] || BANNER_THEMES.slate;
  const initial = (creator.display_name || "B").trim().charAt(0).toUpperCase();
  const socialEntries = Object.entries(creator.social_links || {}).filter(
    ([, url]) =>
      typeof url === "string" &&
      (url.startsWith("https://") || url.startsWith("http://"))
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-5xl px-3.5 py-5 sm:px-6 sm:py-8 lg:px-8">
        <div className="mb-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-slate-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Topics
          </Link>
        </div>

        {/* YouTube-Channel Style Profile Header Card */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/85 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          {/* Clean Solid Editorial Banner */}
          <div className={`h-24 sm:h-32 w-full ${bannerBg} relative`}>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.12),transparent_55%)]" />
          </div>

          <div className="px-4 pb-5 sm:px-7 sm:pb-7">
            {/* Avatar + Name Row */}
            <div className="-mt-10 sm:-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-3.5 sm:gap-4 min-w-0">
                <div className="flex h-20 w-20 sm:h-24 sm:w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-slate-900 text-2xl font-extrabold text-white shadow-sm">
                  {creator.avatar_url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={creator.avatar_url}
                      alt={creator.display_name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initial
                  )}
                </div>

                <div className="min-w-0 pb-0.5">
                  <div className="flex items-center gap-1.5">
                    <h1 className="truncate text-lg font-extrabold tracking-tight text-slate-950 sm:text-2xl">
                      {creator.display_name}
                    </h1>
                    {creator.is_verified && (
                      <BadgeCheck
                        className="h-5 w-5 shrink-0 text-blue-600"
                        aria-label="Verified Educator"
                      />
                    )}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-500">
                    <span>@{creator.handle}</span>
                    {creator.joined_at && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-slate-400" />
                        Joined {creator.joined_at}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Compact Stats Strip */}
              <div className="grid grid-cols-3 divide-x divide-slate-200/80 rounded-xl border border-slate-200/80 bg-slate-50/80 py-2.5 sm:min-w-[270px]">
                <div className="px-3 text-center">
                  <div className="text-sm font-extrabold text-slate-950 tabular-nums sm:text-base">
                    {stats.published_guides}
                  </div>
                  <div className="text-[10px] font-medium text-slate-500">
                    Guides
                  </div>
                </div>
                <div className="px-3 text-center">
                  <div className="text-sm font-extrabold text-slate-950 tabular-nums sm:text-base">
                    {stats.total_reads.toLocaleString("en-IN")}
                  </div>
                  <div className="text-[10px] font-medium text-slate-500">
                    Reads
                  </div>
                </div>
                <div className="px-3 text-center">
                  <div className="text-sm font-extrabold text-blue-600 tabular-nums sm:text-base">
                    {stats.total_helpful.toLocaleString("en-IN")}
                  </div>
                  <div className="text-[10px] font-medium text-slate-500">
                    Helpful
                  </div>
                </div>
              </div>
            </div>

            {/* Bio + College + Expertise + Social Links */}
            <div className="mt-4 space-y-3">
              {creator.bio && (
                <p className="max-w-2xl text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {creator.bio}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                {creator.college && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1 text-slate-700">
                    <GraduationCap className="h-3.5 w-3.5 text-blue-600" />
                    {creator.college}
                  </span>
                )}
                {creator.expertise && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1 text-slate-700">
                    <BookOpen className="h-3.5 w-3.5 text-emerald-600" />
                    {creator.expertise}
                  </span>
                )}
                {socialEntries.map(([platform, url]) => (
                  <a
                    key={platform}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 capitalize text-slate-700 transition hover:border-blue-300 hover:text-blue-700"
                  >
                    <span>{platform}</span>
                    <ExternalLink className="h-3 w-3 text-slate-400" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Published Guides Section */}
        <section className="mt-7 sm:mt-9">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold tracking-tight text-slate-950 sm:text-xl">
                Published Guides
              </h2>
              <p className="text-[11px] text-slate-500 sm:text-xs">
                Reviewed study guides and code tutorials by{" "}
                {creator.display_name}
              </p>
            </div>
            <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 tabular-nums">
              {articles.length} {articles.length === 1 ? "Guide" : "Guides"}
            </span>
          </div>

          {articles.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <p className="text-sm font-bold text-slate-800">
                No guides published yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Check back soon for new tutorials from @{creator.handle}.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
              {articles.map((article) => {
                const diffClass =
                  DIFFICULTY_STYLES[article.difficulty] ||
                  DIFFICULTY_STYLES.Beginner;

                return (
                  <Link
                    key={article.id}
                    href={`/guide/${article.slug}`}
                    className="group flex flex-col justify-between rounded-2xl border border-slate-200/85 bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                          <Layers className="h-3 w-3 text-blue-600" />
                          {article.subject_title} · Unit {article.unit_number}
                        </span>
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${diffClass}`}
                        >
                          {article.difficulty}
                        </span>
                      </div>

                      <h3 className="mt-3 text-sm font-bold leading-snug text-slate-950 transition-colors group-hover:text-blue-700 sm:text-base line-clamp-2">
                        {article.title}
                      </h3>

                      {article.summary && (
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                          {article.summary}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] font-medium text-slate-500 tabular-nums">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3 text-slate-400" />
                          {article.reading_time_mins} min
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Eye className="h-3 w-3 text-slate-400" />
                          {article.views_count}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <ThumbsUp className="h-3 w-3 text-slate-400" />
                          {article.helpful_count}
                        </span>
                      </div>

                      <span className="inline-flex items-center gap-1 font-semibold text-blue-600">
                        Read
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}