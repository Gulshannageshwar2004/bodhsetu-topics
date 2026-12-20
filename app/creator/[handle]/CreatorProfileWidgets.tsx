"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  Eye,
  Layers,
  Share2,
  ThumbsUp,
  Users,
} from "lucide-react";

const API_BASE = "https://api.bodhsetu.in";

export interface PublicArticleItem {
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
}

const DIFFICULTY_STYLES: Record<string, string> = {
  Beginner: "bg-emerald-50 text-emerald-800 border-emerald-200/80",
  Intermediate: "bg-amber-50 text-amber-900 border-amber-200/80",
  Advanced: "bg-rose-50 text-rose-800 border-rose-200/80",
};

export function CreatorAvatar({
  avatarUrl,
  displayName,
}: {
  avatarUrl: string | null;
  displayName: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const initial = (displayName || "B").trim().charAt(0).toUpperCase();

  return (
    <div className="flex h-20 w-20 sm:h-24 sm:w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-[#141413] text-2xl font-extrabold text-white shadow-sm">
      {avatarUrl && !imgFailed ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={avatarUrl}
          alt={displayName}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        initial
      )}
    </div>
  );
}

export function ShareProfileButton({
  displayName,
  handle,
}: {
  displayName: string;
  handle: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const shareUrl = `https://bodhsetu.in/topics/creator/${handle}`;
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({
          title: `${displayName} (@${handle}) — BodhSetu Educator`,
          text: `Read engineering & CS study guides by ${displayName} on BodhSetu.`,
          url: shareUrl,
        });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // User cancelled native share sheet or clipboard unavailable
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E0] bg-white px-3 py-1.5 text-xs font-semibold text-[#141413] transition hover:bg-[#F7F7F5] active:scale-[0.98] cursor-pointer shrink-0"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-700" />
          <span>Link Copied</span>
        </>
      ) : (
        <>
          <Share2 className="h-3.5 w-3.5 text-[#52524E]" />
          <span>Share</span>
        </>
      )}
    </button>
  );
}

export function CreatorStatsStrip({
  handle,
  publishedGuides,
  totalReads,
  initialProfileVisits,
  totalHelpful,
}: {
  handle: string;
  publishedGuides: number;
  totalReads: number;
  initialProfileVisits: number;
  totalHelpful: number;
}) {
  const [profileVisits, setProfileVisits] = useState(initialProfileVisits);
  const trackedRef = useRef(false);

  // Record 1 unique daily profile visit from real browser (excludes self-visit)
  useEffect(() => {
    if (trackedRef.current) return;
    trackedRef.current = true;

    let cancelled = false;

    async function trackVisit() {
      const headers: Record<string, string> = {};
      try {
        const token = localStorage.getItem("bodhsetu_auth_token");
        if (token) headers.Authorization = `Bearer ${token}`;
      } catch {
        // Ignore storage error
      }

      try {
        const res = await fetch(
          `${API_BASE}/api/creators/public/${encodeURIComponent(handle)}/visit`,
          {
            method: "POST",
            headers,
          }
        );
        const data = await res.json().catch(() => null);
        if (
          !cancelled &&
          res.ok &&
          typeof data?.profile_visits === "number"
        ) {
          setProfileVisits(data.profile_visits);
        }
      } catch {
        // Silent fail — never interrupt reading
      }
    }

    trackVisit();
    return () => {
      cancelled = true;
    };
  }, [handle]);

  return (
    <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
      <div className="rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3.5 py-3">
        <div className="flex items-center justify-between text-[11px] font-semibold text-[#6B6B66]">
          <span>Published Guides</span>
          <BookOpen className="h-3.5 w-3.5 text-[#7A7A74]" />
        </div>
        <div className="mt-1 text-lg font-extrabold text-[#141413] tabular-nums sm:text-xl">
          {publishedGuides.toLocaleString("en-IN")}
        </div>
      </div>

      <div className="rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3.5 py-3">
        <div className="flex items-center justify-between text-[11px] font-semibold text-[#6B6B66]">
          <span>Total Reads</span>
          <Eye className="h-3.5 w-3.5 text-[#7A7A74]" />
        </div>
        <div className="mt-1 text-lg font-extrabold text-[#141413] tabular-nums sm:text-xl">
          {totalReads.toLocaleString("en-IN")}
        </div>
      </div>

      <div className="rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3.5 py-3">
        <div className="flex items-center justify-between text-[11px] font-semibold text-[#6B6B66]">
          <span>Profile Visits</span>
          <Users className="h-3.5 w-3.5 text-[#7A7A74]" />
        </div>
        <div className="mt-1 text-lg font-extrabold text-[#141413] tabular-nums sm:text-xl">
          {profileVisits.toLocaleString("en-IN")}
        </div>
      </div>

      <div className="rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3.5 py-3">
        <div className="flex items-center justify-between text-[11px] font-semibold text-[#6B6B66]">
          <span>Helpful Votes</span>
          <ThumbsUp className="h-3.5 w-3.5 text-emerald-700" />
        </div>
        <div className="mt-1 text-lg font-extrabold text-emerald-800 tabular-nums sm:text-xl">
          {totalHelpful.toLocaleString("en-IN")}
        </div>
      </div>
    </div>
  );
}

export function CreatorGuidesList({
  articles,
  creatorName,
  creatorHandle,
}: {
  articles: PublicArticleItem[];
  creatorName: string;
  creatorHandle: string;
}) {
  const [selectedSubject, setSelectedSubject] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"latest" | "popular">("latest");

  const subjects = useMemo(() => {
    const map = new Map<string, string>();
    for (const a of articles) {
      if (a.subject_title && !map.has(a.subject_slug)) {
        map.set(a.subject_slug, a.subject_title);
      }
    }
    return Array.from(map.entries());
  }, [articles]);

  const visibleArticles = useMemo(() => {
    const filtered =
      selectedSubject === "all"
        ? articles
        : articles.filter((a) => a.subject_slug === selectedSubject);

    if (sortBy === "popular") {
      return [...filtered].sort((a, b) => b.views_count - a.views_count);
    }
    return filtered;
  }, [articles, selectedSubject, sortBy]);

  return (
    <section className="mt-7 sm:mt-9">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-base font-bold tracking-tight text-[#141413] sm:text-xl">
            Published Guides
          </h2>
          <p className="text-[11px] text-[#6B6B66] sm:text-xs">
            Reviewed study guides and code tutorials by {creatorName}
          </p>
        </div>

        {articles.length > 1 && (
          <div className="inline-flex self-start rounded-xl border border-[#E4E4E0] bg-white p-1 sm:self-auto">
            <button
              type="button"
              onClick={() => setSortBy("latest")}
              className={`rounded-lg px-3 py-1 text-[11px] font-semibold transition cursor-pointer ${
                sortBy === "latest"
                  ? "bg-[#141413] text-white"
                  : "text-[#52524E] hover:text-[#141413]"
              }`}
            >
              Latest
            </button>
            <button
              type="button"
              onClick={() => setSortBy("popular")}
              className={`rounded-lg px-3 py-1 text-[11px] font-semibold transition cursor-pointer ${
                sortBy === "popular"
                  ? "bg-[#141413] text-white"
                  : "text-[#52524E] hover:text-[#141413]"
              }`}
            >
              Most Read
            </button>
          </div>
        )}
      </div>

      {/* Horizontal Scrollable Subject Filter Chips (YouTube Channel Pattern) */}
      {subjects.length > 1 && (
        <div className="mb-4 flex flex-nowrap gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            onClick={() => setSelectedSubject("all")}
            className={`shrink-0 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              selectedSubject === "all"
                ? "border-[#141413] bg-[#141413] text-white"
                : "border-[#E4E4E0] bg-white text-[#52524E] hover:bg-[#F0F0EC]"
            }`}
          >
            All Subjects ({articles.length})
          </button>
          {subjects.map(([slug, title]) => (
            <button
              key={slug}
              type="button"
              onClick={() => setSelectedSubject(slug)}
              className={`shrink-0 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                selectedSubject === slug
                  ? "border-[#141413] bg-[#141413] text-white"
                  : "border-[#E4E4E0] bg-white text-[#52524E] hover:bg-[#F0F0EC]"
              }`}
            >
              {title}
            </button>
          ))}
        </div>
      )}

      {visibleArticles.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D6D6CF] bg-white p-10 text-center">
          <p className="text-sm font-bold text-[#141413]">
            No guides published yet
          </p>
          <p className="mt-1 text-xs text-[#6B6B66]">
            Check back soon for new tutorials from @{creatorHandle}.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
          {visibleArticles.map((article) => {
            const diffClass =
              DIFFICULTY_STYLES[article.difficulty] ||
              DIFFICULTY_STYLES.Beginner;

            return (
              <Link
                key={article.id}
                href={`/guide/${article.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-[#E4E4E0] bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(20,20,19,0.03)] transition-all hover:-translate-y-0.5 hover:border-[#141413] hover:shadow-md"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-md border border-[#E4E4E0] bg-[#FAFAF8] px-2 py-0.5 text-[10px] font-bold text-[#141413]">
                      <Layers className="h-3 w-3 text-[#52524E]" />
                      {article.subject_title} · Unit {article.unit_number}
                    </span>
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${diffClass}`}
                    >
                      {article.difficulty}
                    </span>
                  </div>

                  <h3 className="mt-3 text-sm font-bold leading-snug text-[#141413] transition-colors group-hover:text-emerald-900 sm:text-base line-clamp-2">
                    {article.title}
                  </h3>

                  {article.summary && (
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#52524E]">
                      {article.summary}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#EFEFEC] pt-3 text-[11px] font-medium text-[#6B6B66] tabular-nums">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3 text-[#7A7A74]" />
                      {article.reading_time_mins} min
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Eye className="h-3 w-3 text-[#7A7A74]" />
                      {article.views_count.toLocaleString("en-IN")}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <ThumbsUp className="h-3 w-3 text-[#7A7A74]" />
                      {article.helpful_count.toLocaleString("en-IN")}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1 font-semibold text-[#141413]">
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
  );
}