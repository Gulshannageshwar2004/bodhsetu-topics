import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowLeft,
  BadgeCheck,
  BookOpen,
  Calendar,
  ExternalLink,
  GraduationCap,
} from "lucide-react";
import Navbar from "../../components/Navbar";
import {
  CreatorAvatar,
  CreatorGuidesList,
  CreatorStatsStrip,
  ShareProfileButton,
  type PublicArticleItem,
} from "./CreatorProfileWidgets";

const API_BASE = "https://api.bodhsetu.in";
const SITE_TOPICS_ORIGIN = "https://bodhsetu.in/topics";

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
    profile_visits?: number;
  };
  articles: PublicArticleItem[];
}

const BANNER_THEMES: Record<string, string> = {
  slate: "bg-[#181817]",
  blue: "bg-slate-800",
  teal: "bg-teal-950",
  emerald: "bg-emerald-950",
  amber: "bg-amber-950",
  indigo: "bg-zinc-900",
};

function isSafeHttpUrl(url?: string | null): url is string {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  return (
    trimmed.length <= 500 &&
    (trimmed.startsWith("https://") || trimmed.startsWith("http://"))
  );
}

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
    return { title: "Educator Not Found — BodhSetu" };
  }

  const canonical = `${SITE_TOPICS_ORIGIN}/creator/${data.creator.handle}`;
  const title = `${data.creator.display_name} (@${data.creator.handle}) — BodhSetu Educator`;
  const description =
    data.creator.bio ||
    `Read ${data.stats.published_guides} reviewed CS & engineering study guides by ${data.creator.display_name} on BodhSetu Topics.`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "profile",
      ...(isSafeHttpUrl(data.creator.avatar_url)
        ? { images: [{ url: data.creator.avatar_url }] }
        : {}),
    },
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
  const safeAvatarUrl = isSafeHttpUrl(creator.avatar_url)
    ? creator.avatar_url
    : null;
  const socialEntries = Object.entries(creator.social_links || {}).filter(
    ([, url]) => isSafeHttpUrl(url)
  );

  const profileJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person",
      name: creator.display_name,
      alternateName: `@${creator.handle}`,
      description: creator.bio || undefined,
      url: `${SITE_TOPICS_ORIGIN}/creator/${creator.handle}`,
      ...(safeAvatarUrl ? { image: safeAvatarUrl } : {}),
      ...(creator.college
        ? {
            affiliation: {
              "@type": "EducationalOrganization",
              name: creator.college,
            },
          }
        : {}),
      ...(socialEntries.length > 0
        ? { sameAs: socialEntries.map(([, url]) => url) }
        : {}),
    },
  };

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#141413]">
      <Navbar />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(profileJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <main className="mx-auto max-w-5xl px-3.5 py-5 pb-16 sm:px-6 sm:py-8 lg:px-8">
        <div className="mb-4 flex items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B6B66] transition hover:text-[#141413]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Topics
          </Link>

          <ShareProfileButton
            displayName={creator.display_name}
            handle={creator.handle}
          />
        </div>

        {/* Editorial Creator Header Card */}
        <section className="overflow-hidden rounded-2xl border border-[#E4E4E0] bg-white shadow-[0_1px_3px_rgba(20,20,19,0.04)]">
          {/* Clean Solid Editorial Banner */}
          <div className={`h-24 sm:h-32 w-full ${bannerBg} relative`}>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.10),transparent_58%)]" />
          </div>

          <div className="px-4 pb-5 sm:px-7 sm:pb-7">
            {/* Avatar + Name Row */}
            <div className="-mt-10 sm:-mt-12 flex items-end gap-3.5 sm:gap-4 min-w-0">
              <CreatorAvatar
                avatarUrl={safeAvatarUrl}
                displayName={creator.display_name}
              />

              <div className="min-w-0 pb-0.5">
                <div className="flex items-center gap-1.5">
                  <h1 className="truncate text-lg font-extrabold tracking-tight text-[#141413] sm:text-2xl">
                    {creator.display_name}
                  </h1>
                  {creator.is_verified && (
                    <BadgeCheck
                      className="h-5 w-5 shrink-0 text-emerald-700"
                      aria-label="Verified Educator"
                    />
                  )}
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#6B6B66]">
                  <span className="font-mono">@{creator.handle}</span>
                  {creator.joined_at && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-[#7A7A74]" />
                      Joined {creator.joined_at}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Bio + College + Expertise + Social Links */}
            {(creator.bio ||
              creator.college ||
              creator.expertise ||
              socialEntries.length > 0) && (
              <div className="mt-4 space-y-3">
                {creator.bio && (
                  <p className="max-w-2xl text-xs leading-relaxed text-[#52524E] sm:text-sm">
                    {creator.bio}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                  {creator.college && (
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E0] bg-[#FAFAF8] px-2.5 py-1 text-[#141413]">
                      <GraduationCap className="h-3.5 w-3.5 text-[#52524E]" />
                      {creator.college}
                    </span>
                  )}
                  {creator.expertise && (
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E0] bg-[#FAFAF8] px-2.5 py-1 text-[#141413]">
                      <BookOpen className="h-3.5 w-3.5 text-emerald-700" />
                      {creator.expertise}
                    </span>
                  )}
                  {socialEntries.map(([platform, url]) => (
                    <a
                      key={platform}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E0] bg-white px-2.5 py-1 capitalize text-[#141413] transition hover:border-[#141413]"
                    >
                      <span>{platform}</span>
                      <ExternalLink className="h-3 w-3 text-[#7A7A74]" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Live 4-Metric Bar (2x2 on Phone, 4-Col on Laptop + Unique Visit Tracker) */}
            <CreatorStatsStrip
              handle={creator.handle}
              publishedGuides={stats.published_guides}
              totalReads={stats.total_reads}
              initialProfileVisits={stats.profile_visits ?? 0}
              totalHelpful={stats.total_helpful}
            />
          </div>
        </section>

        {/* Filterable & Sortable Published Guides */}
        <CreatorGuidesList
          articles={articles}
          creatorName={creator.display_name}
          creatorHandle={creator.handle}
        />
      </main>
    </div>
  );
}