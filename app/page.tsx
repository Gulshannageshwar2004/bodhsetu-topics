import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowUpRight,
  FileText,
  Home,
  LayoutGrid,
  Library,
  ScrollText,
} from "lucide-react";
import Navbar from "./components/Navbar";
import TopicsExplorer, {
  type CommunityGuideCard,
  type SafeSubject,
} from "./components/TopicsExplorer";
import { getAllSubjects } from "../sanity/lib/queries";

export const revalidate = 60; // Refresh subjects & newly approved guides every 60s

const API_BASE = "https://api.bodhsetu.in";
const SITE_TOPICS_URL = "https://bodhsetu.in/topics";

export const metadata: Metadata = {
  title: "BodhSetu Topics — Free Engineering & Computer Science Study Guides",
  description:
    "Unit-wise syllabus, reviewed educator study guides, code examples, and exam-focused tutorials across Computer Science, Data Science, AI, and Engineering.",
  alternates: {
    canonical: SITE_TOPICS_URL,
  },
  openGraph: {
    title: "BodhSetu Topics — Engineering & CS Study Guides",
    description:
      "Unit-wise syllabus, reviewed educator guides, and exam-focused CS tutorials on BodhSetu.",
    url: SITE_TOPICS_URL,
    type: "website",
  },
};

const ALLOWED_COLORS = new Set([
  "blue",
  "green",
  "teal",
  "amber",
  "orange",
  "purple",
  "rose",
]);

const ALLOWED_DIFFICULTIES = new Set(["Beginner", "Intermediate", "Advanced"]);
const SAFE_GUIDE_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SAFE_HANDLE_RE = /^[a-z0-9_]{3,28}$/;

function isSafeSlug(slug?: string | null): slug is string {
  if (typeof slug !== "string") return false;
  const trimmed = slug.trim();
  return (
    trimmed.length >= 1 &&
    trimmed.length <= 120 &&
    /^[a-z0-9-]+$/i.test(trimmed)
  );
}

function isSafeHttpUrl(url: unknown): url is string {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  return (
    trimmed.length <= 500 &&
    (trimmed.startsWith("https://") || trimmed.startsWith("http://"))
  );
}

function sanitizeText(
  value: unknown,
  fallback: string,
  maxLength: number
): string {
  if (typeof value !== "string") return fallback;
  const cleaned = value.replace(/\s+/g, " ").trim();
  return cleaned ? cleaned.slice(0, maxLength) : fallback;
}

function toSafeCount(value: unknown, max = 999): number {
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? Math.min(max, Math.floor(num)) : 0;
}

function sanitizeCommunityArticles(raw: unknown): CommunityGuideCard[] {
  if (!Array.isArray(raw)) return [];
  const list: CommunityGuideCard[] = [];

  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const slug = typeof rec.slug === "string" ? rec.slug.trim().toLowerCase() : "";
    const id = Number(rec.id);
    if (!Number.isFinite(id) || id <= 0 || !SAFE_GUIDE_SLUG_RE.test(slug)) {
      continue;
    }

    const rawDifficulty =
      typeof rec.difficulty === "string" ? rec.difficulty.trim() : "Beginner";
    const difficulty = ALLOWED_DIFFICULTIES.has(rawDifficulty)
      ? rawDifficulty
      : "Beginner";

    const rawAuthor =
      rec.author && typeof rec.author === "object"
        ? (rec.author as Record<string, unknown>)
        : null;
    const rawHandle =
      rawAuthor && typeof rawAuthor.handle === "string"
        ? rawAuthor.handle.trim().toLowerCase()
        : "";

    list.push({
      id: Math.floor(id),
      title: sanitizeText(rec.title, "Untitled Guide", 180),
      slug,
      summary: sanitizeText(rec.summary, "", 360),
      department_slug: sanitizeText(rec.department_slug, "core-cs", 48).toLowerCase(),
      subject_slug: sanitizeText(rec.subject_slug, "general", 120).toLowerCase(),
      subject_title: sanitizeText(rec.subject_title, "Computer Science", 140),
      unit_number: Math.max(1, toSafeCount(rec.unit_number, 12) || 1),
      difficulty,
      reading_time_mins: Math.max(1, toSafeCount(rec.reading_time_mins, 90) || 5),
      views_count: toSafeCount(rec.views_count, 10_000_000),
      helpful_count: toSafeCount(rec.helpful_count, 10_000_000),
      published_at:
        typeof rec.published_at === "string" ? rec.published_at : null,
      author: rawAuthor
        ? {
            handle: SAFE_HANDLE_RE.test(rawHandle) ? rawHandle : "",
            display_name: sanitizeText(
              rawAuthor.display_name,
              "BodhSetu Educator",
              120
            ),
            avatar_url: isSafeHttpUrl(rawAuthor.avatar_url)
              ? rawAuthor.avatar_url.trim()
              : null,
            is_verified: Boolean(rawAuthor.is_verified),
            college: sanitizeText(rawAuthor.college, "", 160),
          }
        : null,
    });
  }

  return list;
}

async function fetchInitialCommunityGuides(): Promise<
  CommunityGuideCard[] | undefined
> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);

  try {
    const res = await fetch(`${API_BASE}/api/topics/articles?limit=48`, {
      next: { revalidate: 60 },
      signal: controller.signal,
    });
    if (!res.ok) return undefined;
    const data = (await res.json().catch(() => null)) as {
      articles?: unknown;
    } | null;
    if (!data || !Array.isArray(data.articles)) return undefined;
    return sanitizeCommunityArticles(data.articles);
  } catch {
    // Return undefined so TopicsExplorer smoothly fetches on the client
    return undefined;
  } finally {
    clearTimeout(timer);
  }
}

export default async function TopicsExplorePage() {
  const [rawSubjects, initialArticles] = await Promise.all([
    getAllSubjects().catch(() => []),
    fetchInitialCommunityGuides(),
  ]);

  const subjects: SafeSubject[] = Array.isArray(rawSubjects)
    ? rawSubjects
        .filter((s) => s && isSafeSlug(s.slug))
        .map((s) => {
          const rawColor =
            typeof s.cardColor === "string"
              ? s.cardColor.trim().toLowerCase()
              : "blue";

          return {
            id: sanitizeText(s._id, s.slug, 80),
            title: sanitizeText(s.title, "Untitled Subject", 120),
            slug: s.slug.trim(),
            branchTag: sanitizeText(s.branchTag, "Computer Science", 48),
            shortDescription: sanitizeText(
              s.shortDescription,
              "Complete structured syllabus, key concepts, and exam-ready topic explanations.",
              220
            ),
            cardColor: ALLOWED_COLORS.has(rawColor) ? rawColor : "blue",
            unitCount: toSafeCount(s.unitCount),
            topicCount: toSafeCount(s.topicCount),
          };
        })
    : [];

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "BodhSetu Topics — Free Engineering & Computer Science Study Guides",
    url: SITE_TOPICS_URL,
    description:
      "Unit-wise syllabus, reviewed educator guides, and exam-focused computer science tutorials.",
    isPartOf: {
      "@type": "WebSite",
      name: "BodhSetu",
      url: "https://bodhsetu.in",
    },
  };

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#141413] pb-20 md:pb-0">
      <Navbar />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(collectionJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <main>
        <TopicsExplorer
          subjects={subjects}
          initialArticles={initialArticles}
        />

        {/* Companion Study Resources */}
        <section className="mx-auto max-w-6xl px-3.5 pb-10 sm:px-6 lg:px-8 lg:pb-14">
          <div className="border-t border-[#E4E4E0] pt-8 sm:pt-10">
            <div className="mb-5 max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B6B66]">
                More on BodhSetu
              </p>
              <h2 className="mt-1 text-base font-bold tracking-tight text-[#141413] sm:text-xl">
                Pair these guides with notes, PYQs, and free books
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
              <a
                href="https://bodhsetu.in/notes"
                referrerPolicy="strict-origin-when-cross-origin"
                className="group flex items-start gap-3.5 rounded-2xl border border-[#E4E4E0] bg-white p-4 shadow-[0_1px_2px_rgba(20,20,19,0.03)] transition-all hover:border-[#141413] hover:shadow-sm sm:flex-col sm:justify-between sm:p-5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E4E4E0] bg-[#F7F7F5] text-[#141413]">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#141413] sm:text-base">
                      Handwritten Notes
                    </h3>
                    <ArrowUpRight className="h-4 w-4 text-[#7A7A74] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#141413] shrink-0" />
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#52524E]">
                    Unit-wise handwritten PDFs across B.Tech, Polytechnic,
                    Pharmacy, MBA, M.Tech &amp; Nursing.
                  </p>
                </div>
              </a>

              <a
                href="https://bodhsetu.in/pyq"
                referrerPolicy="strict-origin-when-cross-origin"
                className="group flex items-start gap-3.5 rounded-2xl border border-[#E4E4E0] bg-white p-4 shadow-[0_1px_2px_rgba(20,20,19,0.03)] transition-all hover:border-emerald-700 hover:shadow-sm sm:flex-col sm:justify-between sm:p-5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200/80 bg-emerald-50 text-emerald-800">
                  <ScrollText className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#141413] sm:text-base">
                      PYQ Papers
                    </h3>
                    <ArrowUpRight className="h-4 w-4 text-[#7A7A74] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-800 shrink-0" />
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#52524E]">
                    Previous year question papers sorted by branch, semester,
                    and exam year — always free.
                  </p>
                </div>
              </a>

              <a
                href="https://bodhsetu.in/books"
                referrerPolicy="strict-origin-when-cross-origin"
                className="group flex items-start gap-3.5 rounded-2xl border border-[#E4E4E0] bg-white p-4 shadow-[0_1px_2px_rgba(20,20,19,0.03)] transition-all hover:border-amber-700 hover:shadow-sm sm:flex-col sm:justify-between sm:p-5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-200/80 bg-amber-50 text-amber-800">
                  <Library className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#141413] sm:text-base">
                      Free Books Library
                    </h3>
                    <ArrowUpRight className="h-4 w-4 text-[#7A7A74] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-amber-800 shrink-0" />
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#52524E]">
                    Reference e-books, classic novels, and self-growth titles
                    free to read online or download.
                  </p>
                </div>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Editorial Footer */}
      <footer className="border-t border-[#E4E4E0] bg-white py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-[#6B6B66] sm:flex-row sm:px-6 lg:px-8">
          <p className="font-medium text-center sm:text-left">
            © {new Date().getFullYear()}{" "}
            <a
              href="https://bodhsetu.in"
              className="font-bold text-[#141413] hover:underline"
            >
              BodhSetu
            </a>{" "}
            · Study Guides, Notes, PYQs &amp; Books
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 font-semibold text-[#52524E]">
            <Link
              href="/creator-studio"
              className="text-[#141413] hover:underline"
            >
              Creator Studio
            </Link>
            <a
              href="https://bodhsetu.in/notes"
              className="hover:text-[#141413] transition-colors"
            >
              Notes
            </a>
            <a
              href="https://bodhsetu.in/pyq"
              className="hover:text-[#141413] transition-colors"
            >
              PYQ Papers
            </a>
            <a
              href="https://bodhsetu.in/books"
              className="hover:text-[#141413] transition-colors"
            >
              Free Books
            </a>
            <a
              href="https://bodhsetu.in"
              className="hover:text-[#141413] transition-colors"
            >
              Main Site
            </a>
          </div>
        </div>
      </footer>

      {/* Mobile App-Style Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Topics Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[#E4E4E0] bg-white/95 backdrop-blur-md px-1.5 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(20,20,19,0.04)]"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          <a
            href="#departments"
            className="flex flex-col items-center justify-center gap-0.5 rounded-xl bg-[#F0F0EC] py-1.5 text-[10px] font-semibold text-[#141413]"
          >
            <LayoutGrid className="h-[18px] w-[18px] text-[#141413]" />
            <span>Tracks</span>
          </a>
          <a
            href="https://bodhsetu.in"
            className="flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold text-[#6B6B66] hover:text-[#141413]"
          >
            <Home className="h-[18px] w-[18px] text-[#7A7A74]" />
            <span>Home</span>
          </a>
          <a
            href="https://bodhsetu.in/notes"
            className="flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold text-[#6B6B66] hover:text-[#141413]"
          >
            <FileText className="h-[18px] w-[18px] text-[#52524E]" />
            <span>Notes</span>
          </a>
          <a
            href="https://bodhsetu.in/pyq"
            className="flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold text-[#6B6B66] hover:text-[#141413]"
          >
            <ScrollText className="h-[18px] w-[18px] text-emerald-700" />
            <span>PYQ</span>
          </a>
          <a
            href="https://bodhsetu.in/books"
            className="flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold text-[#6B6B66] hover:text-[#141413]"
          >
            <Library className="h-[18px] w-[18px] text-amber-700" />
            <span>Books</span>
          </a>
        </div>
      </nav>
    </div>
  );
}