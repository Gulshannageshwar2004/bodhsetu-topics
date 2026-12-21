"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BookMarked,
  Calculator,
  Clock,
  Code2,
  Cpu,
  Database,
  Eye,
  FileEdit,
  Globe,
  Layers,
  RefreshCw,
  Search,
  Server,
  ThumbsUp,
  X,
} from "lucide-react";

const API_BASE = "https://api.bodhsetu.in";
const SAFE_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SAFE_HANDLE_RE = /^[a-z0-9_]{3,28}$/;
const GUIDES_TIMEOUT_MS = 12000;
const QUICK_SEARCH_TERMS = ["Compiler", "Cloud", "Maths", "Web", "DSA"] as const;

export interface SafeSubject {
  id: string;
  title: string;
  slug: string;
  branchTag: string;
  shortDescription: string;
  cardColor: string;
  unitCount: number;
  topicCount: number;
}

export interface CommunityGuideCard {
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
  author?: {
    handle: string;
    display_name: string;
    avatar_url?: string | null;
    is_verified?: boolean;
    college?: string;
  } | null;
}

interface DepartmentConfig {
  id: string;
  name: string;
  shortName: string;
  subtitle: string;
  keywords: string[];
  surface: string;
  iconBox: string;
  badge: string;
  Icon: React.ComponentType<{ className?: string }>;
}

const DEPARTMENTS: DepartmentConfig[] = [
  {
    id: "core-cs",
    name: "Core CS Subjects",
    shortName: "Core CS",
    subtitle: "Compiler, OS, CN, TOC, Architecture",
    keywords: [
      "compiler",
      "operating system",
      "network",
      "toc",
      "theory of computation",
      "architecture",
      "software",
      "cse/it",
      "core cs",
    ],
    surface: "bg-[#F0FDFA] border-teal-200/75 hover:border-teal-400",
    iconBox: "bg-teal-600/10 text-teal-700 border-teal-200/80",
    badge: "bg-white/85 text-teal-800 border-teal-200/80",
    Icon: Cpu,
  },
  {
    id: "web-dev",
    name: "Web & App Dev",
    shortName: "Web Dev",
    subtitle: "HTML, CSS, JS, React, Java, PHP",
    keywords: [
      "web",
      "html",
      "css",
      "javascript",
      "react",
      "next",
      "node",
      "php",
      "servlet",
      "jsp",
      "android",
      "frontend",
      "backend",
    ],
    surface: "bg-[#EEF2FF] border-indigo-200/75 hover:border-indigo-400",
    iconBox: "bg-indigo-600/10 text-indigo-700 border-indigo-200/80",
    badge: "bg-white/85 text-indigo-800 border-indigo-200/80",
    Icon: Globe,
  },
  {
    id: "ai-data",
    name: "AI, ML & Data",
    shortName: "AI & Data",
    subtitle: "Machine Learning, Data Science, NLP",
    keywords: [
      "ai",
      "ml",
      "machine learning",
      "data science",
      "aiml",
      "deep learning",
      "nlp",
      "analytics",
      "artificial intelligence",
    ],
    surface: "bg-[#F0F9FF] border-sky-200/80 hover:border-sky-400",
    iconBox: "bg-sky-600/10 text-sky-700 border-sky-200/80",
    badge: "bg-white/85 text-sky-800 border-sky-200/80",
    Icon: Database,
  },
  {
    id: "cloud-devops",
    name: "Cloud & Systems",
    shortName: "Cloud",
    subtitle: "AWS, Virtualization, DevOps, System Design",
    keywords: [
      "cloud",
      "aws",
      "gcp",
      "azure",
      "devops",
      "docker",
      "virtualization",
      "system design",
      "distributed",
      "iaas",
      "saas",
    ],
    surface: "bg-[#FFFBEB] border-amber-200/80 hover:border-amber-400",
    iconBox: "bg-amber-600/10 text-amber-800 border-amber-200/80",
    badge: "bg-white/85 text-amber-900 border-amber-200/80",
    Icon: Server,
  },
  {
    id: "maths",
    name: "Engineering Maths",
    shortName: "Maths",
    subtitle: "Linear Algebra, Laplace, Numerical, Stats",
    keywords: [
      "math",
      "mathematics",
      "algebra",
      "laplace",
      "fourier",
      "numerical",
      "statistics",
      "probability",
      "discrete",
      "calculus",
    ],
    surface: "bg-[#FFF1F2] border-rose-200/75 hover:border-rose-400",
    iconBox: "bg-rose-600/10 text-rose-700 border-rose-200/80",
    badge: "bg-white/85 text-rose-800 border-rose-200/80",
    Icon: Calculator,
  },
  {
    id: "dsa-coding",
    name: "DSA & Languages",
    shortName: "DSA",
    subtitle: "Arrays, Trees, Graphs, C++, Java, Python",
    keywords: [
      "dsa",
      "data structure",
      "algorithm",
      "c++",
      "java",
      "python",
      "programming",
      "coding",
      "interview",
    ],
    surface: "bg-[#ECFDF5] border-emerald-200/75 hover:border-emerald-400",
    iconBox: "bg-emerald-600/10 text-emerald-700 border-emerald-200/80",
    badge: "bg-white/85 text-emerald-800 border-emerald-200/80",
    Icon: Code2,
  },
];

const CARD_ACCENTS: Record<
  string,
  {
    topBar: string;
    tag: string;
    hoverBorder: string;
    cta: string;
  }
> = {
  blue: {
    topBar: "bg-blue-600",
    tag: "bg-blue-50 text-blue-700 border-blue-100",
    hoverBorder: "hover:border-blue-300",
    cta: "text-blue-700 group-hover:text-blue-800",
  },
  green: {
    topBar: "bg-emerald-600",
    tag: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
    hoverBorder: "hover:border-emerald-300",
    cta: "text-emerald-700 group-hover:text-emerald-800",
  },
  teal: {
    topBar: "bg-teal-600",
    tag: "bg-teal-50 text-teal-700 border-teal-200/70",
    hoverBorder: "hover:border-teal-300",
    cta: "text-teal-700 group-hover:text-teal-800",
  },
  amber: {
    topBar: "bg-amber-500",
    tag: "bg-amber-50 text-amber-800 border-amber-200/80",
    hoverBorder: "hover:border-amber-300",
    cta: "text-amber-700 group-hover:text-amber-800",
  },
  orange: {
    topBar: "bg-amber-600",
    tag: "bg-amber-50 text-amber-800 border-amber-200/80",
    hoverBorder: "hover:border-amber-300",
    cta: "text-amber-700 group-hover:text-amber-800",
  },
  purple: {
    topBar: "bg-slate-800",
    tag: "bg-slate-100 text-slate-700 border-slate-200",
    hoverBorder: "hover:border-slate-400",
    cta: "text-slate-800 group-hover:text-slate-950",
  },
  rose: {
    topBar: "bg-rose-600",
    tag: "bg-rose-50 text-rose-700 border-rose-200/70",
    hoverBorder: "hover:border-rose-300",
    cta: "text-rose-700 group-hover:text-rose-800",
  },
};

const DIFFICULTY_STYLES: Record<string, string> = {
  Beginner: "bg-emerald-50 text-emerald-800 border-emerald-200/80",
  Intermediate: "bg-amber-50 text-amber-900 border-amber-200/80",
  Advanced: "bg-rose-50 text-rose-800 border-rose-200/80",
};

function isSafeHttpUrl(url?: string | null): url is string {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  return (
    trimmed.length <= 500 &&
    (trimmed.startsWith("https://") || trimmed.startsWith("http://"))
  );
}

function matchesDepartment(
  subject: SafeSubject,
  dept: DepartmentConfig
): boolean {
  const haystack =
    `${subject.title} ${subject.branchTag} ${subject.shortDescription}`.toLowerCase();
  return dept.keywords.some((kw) => haystack.includes(kw));
}

export default function TopicsExplorer({
  subjects,
  initialArticles,
}: {
  subjects: SafeSubject[];
  initialArticles?: CommunityGuideCard[];
}) {
  const [query, setQuery] = useState("");
  const [selectedDept, setSelectedDept] = useState<string>("all");
  const [guideSort, setGuideSort] = useState<"latest" | "popular">("latest");
  const [guides, setGuides] = useState<CommunityGuideCard[]>(
    initialArticles ?? []
  );
  const [guidesLoading, setGuidesLoading] = useState(
    initialArticles === undefined
  );
  const [guidesError, setGuidesError] = useState(false);
  const [retryTick, setRetryTick] = useState(0);
  const [brokenAvatars, setBrokenAvatars] = useState<Record<number, boolean>>(
    {}
  );

  const coursesRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const handleRetryGuides = () => {
    setGuidesLoading(true);
    setGuidesError(false);
    setRetryTick((t) => t + 1);
  };

  // Fetch approved community guides automatically if not pre-supplied via SSR
  useEffect(() => {
    if (initialArticles !== undefined) return;
    let cancelled = false;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), GUIDES_TIMEOUT_MS);

    async function fetchCommunityGuides() {
      try {
        const res = await fetch(`${API_BASE}/api/topics/articles?limit=48`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!res.ok) {
          if (!cancelled) setGuidesError(true);
          return;
        }
        const data = await res.json().catch(() => null);
        if (!cancelled && Array.isArray(data?.articles)) {
          setGuides(data.articles as CommunityGuideCard[]);
          setGuidesError(false);
        }
      } catch {
        if (!cancelled) {
          setGuidesError(true);
        }
      } finally {
        clearTimeout(timer);
        if (!cancelled) {
          setGuidesLoading(false);
        }
      }
    }

    fetchCommunityGuides();
    return () => {
      cancelled = true;
      clearTimeout(timer);
      controller.abort();
    };
  }, [initialArticles, retryTick]);

  // Press "/" anywhere (outside inputs) to jump straight into search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (e.key === "/" && !isTyping && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (
        e.key === "Escape" &&
        document.activeElement === searchInputRef.current
      ) {
        setQuery("");
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const normalizedQuery = query.trim().slice(0, 80).toLowerCase();

  const departmentCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const dept of DEPARTMENTS) {
      const subjectHits = subjects.filter((s) =>
        matchesDepartment(s, dept)
      ).length;
      const guideHits = guides.filter(
        (g) => g.department_slug === dept.id
      ).length;
      counts[dept.id] = subjectHits + guideHits;
    }
    return counts;
  }, [subjects, guides]);

  const activeDepartment = useMemo(
    () => DEPARTMENTS.find((d) => d.id === selectedDept) || null,
    [selectedDept]
  );

  const filteredSubjects = useMemo(() => {
    return subjects.filter((subject) => {
      if (!SAFE_SLUG_RE.test(subject.slug)) return false;
      if (activeDepartment && !matchesDepartment(subject, activeDepartment)) {
        return false;
      }
      if (!normalizedQuery) return true;
      const haystack =
        `${subject.title} ${subject.branchTag} ${subject.shortDescription}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [subjects, activeDepartment, normalizedQuery]);

  const filteredGuides = useMemo(() => {
    const base = guides.filter((g) => {
      if (!SAFE_SLUG_RE.test(g.slug)) return false;
      if (activeDepartment && g.department_slug !== activeDepartment.id) {
        return false;
      }
      if (!normalizedQuery) return true;
      const haystack = [
        g.title,
        g.subject_title,
        g.summary,
        g.author?.display_name || "",
        g.author?.handle || "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });

    if (guideSort === "popular") {
      return [...base].sort((a, b) => b.views_count - a.views_count);
    }
    return base;
  }, [guides, activeDepartment, normalizedQuery, guideSort]);

  const handleSelectDepartment = (deptId: string) => {
    const next = selectedDept === deptId ? "all" : deptId;
    setSelectedDept(next);
    if (next !== "all" && typeof window !== "undefined") {
      requestAnimationFrame(() => {
        coursesRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    }
  };

  const hasActiveFilters = Boolean(activeDepartment || normalizedQuery);

  return (
    <>
      {/* Compact Mobile-First Search Header */}
      <section className="border-b border-[#E4E4E0] bg-white">
        <div className="mx-auto max-w-6xl px-3.5 py-5 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-900">
                <span>BodhSetu Topics</span>
                <span className="h-1 w-1 rounded-full bg-slate-300" />
                <span className="text-slate-500 tabular-nums">
                  {subjects.length}{" "}
                  {subjects.length === 1 ? "Course" : "Courses"}
                  {guides.length > 0 && (
                    <>
                      {" "}
                      · {guides.length}{" "}
                      {guides.length === 1 ? "Guide" : "Guides"}
                    </>
                  )}
                </span>
              </div>
              <h1 className="mt-1.5 text-xl font-extrabold tracking-tight text-[#141413] sm:text-3xl lg:text-[36px] lg:leading-[1.15]">
                Learn subjects from fundamentals to exam mastery.
              </h1>
              <p className="mt-1.5 text-xs leading-relaxed text-[#52524E] sm:text-sm">
                Pick a department to open unit-wise roadmaps, reviewed educator
                guides, and exam-ready code explanations.
              </p>
            </div>

            {/* Instant Search Box */}
            <div className="w-full lg:max-w-sm">
              <label htmlFor="topics-search" className="sr-only">
                Search subjects, guides, and educators
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  ref={searchInputRef}
                  id="topics-search"
                  type="search"
                  value={query}
                  maxLength={80}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search Compiler, Cloud, Maths, or author..."
                  className="w-full rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] py-2.5 pl-10 pr-12 text-base font-medium text-[#141413] placeholder:text-[#7A7A74] outline-none transition focus:border-[#00796B] focus:bg-white focus:ring-2 focus:ring-teal-600/10 sm:text-sm"
                />
                {query ? (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setQuery("")}
                    className="bs-press absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <kbd className="pointer-events-none hidden sm:inline-flex items-center absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-[#E4E4E0] bg-white px-1.5 py-0.5 text-[10px] font-semibold text-[#7A7A74]">
                    /
                  </kbd>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Explorer Area */}
      <div className="mx-auto max-w-6xl px-3.5 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        {/* SECTION 1: Compact 2-Column Mobile Department Tiles */}
        <section id="departments" aria-label="Departments">
          <div className="mb-3.5 flex items-center justify-between gap-2 sm:mb-4">
            <div>
              <h2 className="text-base font-bold tracking-tight text-[#141413] sm:text-xl">
                Departments &amp; Tracks
              </h2>
              <p className="text-[11px] text-[#6B6B66] sm:text-xs">
                Tap a track to filter full courses and community study guides
              </p>
            </div>

            {selectedDept !== "all" && (
              <button
                type="button"
                onClick={() => setSelectedDept("all")}
                className="bs-press rounded-lg border border-[#E4E4E0] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#141413] hover:bg-[#F7F7F5] cursor-pointer shrink-0"
              >
                Show All
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5 lg:grid-cols-6">
            {DEPARTMENTS.map((dept) => {
              const Icon = dept.Icon;
              const count = departmentCounts[dept.id] || 0;
              const isSelected = selectedDept === dept.id;

              return (
                <button
                  key={dept.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSelectDepartment(dept.id)}
                  className={`group bs-press flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-all duration-150 hover:-translate-y-0.5 cursor-pointer sm:p-4 ${
                    dept.surface
                  } ${
                    isSelected
                      ? "ring-2 ring-[#141413] border-[#141413] shadow-sm"
                      : "shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-xl border transition-transform duration-150 group-hover:scale-105 sm:h-9 sm:w-9 shrink-0 ${dept.iconBox}`}
                    >
                      <Icon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
                    </div>
                    <span
                      className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${dept.badge}`}
                    >
                      {count > 0 ? `${count} Live` : "Soon"}
                    </span>
                  </div>

                  <div className="mt-3">
                    <h3 className="text-[13px] font-bold leading-snug text-slate-950 sm:text-sm">
                      {dept.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-600">
                      {dept.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Active Filter Context Bar (Appears only when filtering/searching) */}
        {hasActiveFilters && (
          <div className="bs-fade-up mt-5 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold text-[#6B6B66]">
              Showing:
            </span>
            {activeDepartment && (
              <button
                type="button"
                onClick={() => setSelectedDept("all")}
                className="bs-press inline-flex items-center gap-1 rounded-lg border border-[#141413] bg-[#141413] px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
              >
                <span>{activeDepartment.shortName}</span>
                <X className="h-3 w-3" />
              </button>
            )}
            {normalizedQuery && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="bs-press inline-flex items-center gap-1 rounded-lg border border-[#E4E4E0] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#141413] hover:bg-[#F7F7F5] cursor-pointer"
              >
                <span>&ldquo;{query.trim()}&rdquo;</span>
                <X className="h-3 w-3 text-[#6B6B66]" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setSelectedDept("all");
                setQuery("");
              }}
              className="text-[11px] font-semibold text-[#00796B] hover:underline cursor-pointer ml-1"
            >
              Reset all
            </button>
          </div>
        )}

        {/* SECTION 2: Courses & Subject Roadmaps */}
        <section
          ref={coursesRef}
          id="subjects"
          className="mt-7 scroll-mt-20 sm:mt-10"
        >
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 sm:mb-5">
            <div className="min-w-0">
              <h2 className="text-base font-bold tracking-tight text-[#141413] sm:text-xl">
                {activeDepartment ? activeDepartment.name : "All Subjects"}
              </h2>
              <p className="text-[11px] text-[#6B6B66] sm:text-xs">
                {activeDepartment
                  ? "Full syllabus, unit breakdowns, and detailed study guides"
                  : "Open any subject for unit-wise syllabus and topic guides"}
              </p>
            </div>

            <span className="rounded-lg border border-[#E4E4E0] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#52524E] tabular-nums">
              {filteredSubjects.length}{" "}
              {filteredSubjects.length === 1 ? "Subject" : "Subjects"}
            </span>
          </div>

          <div
            key={`subj-${selectedDept}-${normalizedQuery}`}
            className="bs-fade-up"
          >
            {filteredSubjects.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#D6D6CF] bg-white px-5 py-9 text-center">
                <p className="text-sm font-bold text-[#141413]">
                  {normalizedQuery
                    ? `No subjects matched "${query.trim()}"`
                    : `${activeDepartment?.name || "This track"} courses are being prepared`}
                </p>
                <p className="mt-1 text-xs text-[#6B6B66]">
                  {filteredGuides.length > 0
                    ? `Explore ${filteredGuides.length} approved educator ${
                        filteredGuides.length === 1 ? "guide" : "guides"
                      } below.`
                    : normalizedQuery
                    ? "Try one of these popular topics or reset your search."
                    : "Browse all live subjects right now while new unit-wise courses roll out."}
                </p>

                {normalizedQuery && (
                  <div className="mt-3.5 flex flex-wrap justify-center gap-1.5">
                    {QUICK_SEARCH_TERMS.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setQuery(term)}
                        className="bs-press rounded-lg border border-[#E4E4E0] bg-[#FAFAF8] px-2.5 py-1 text-[11px] font-semibold text-[#141413] hover:border-[#00796B] hover:text-[#00796B] cursor-pointer"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setSelectedDept("all");
                  }}
                  className="bs-press mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#141413] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2A2A27] cursor-pointer"
                >
                  View All Live Subjects
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
                {filteredSubjects.map((subject) => {
                  const style =
                    CARD_ACCENTS[subject.cardColor] || CARD_ACCENTS.blue;
                  const hasTopics = subject.topicCount > 0;

                  return (
                    <Link
                      key={subject.id}
                      href={`/${subject.slug}`}
                      className={`group bs-press relative flex flex-col overflow-hidden rounded-2xl border border-[#E4E4E0] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md ${style.hoverBorder}`}
                    >
                      <div className={`h-1 w-full ${style.topBar}`} />

                      <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-5">
                        <div>
                          <div className="flex items-center justify-between gap-1.5">
                            <span
                              className={`inline-block max-w-full truncate rounded-md border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider sm:px-2 sm:text-[10px] ${style.tag}`}
                            >
                              {subject.branchTag}
                            </span>

                            {!hasTopics && (
                              <span className="hidden sm:inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-500 shrink-0">
                                <Clock className="h-3 w-3" />
                                Syllabus
                              </span>
                            )}
                          </div>

                          <h3 className="mt-2.5 text-[13px] font-bold leading-snug tracking-tight text-slate-950 transition-colors group-hover:text-[#00796B] sm:mt-3 sm:text-base lg:text-lg line-clamp-2">
                            {subject.title}
                          </h3>

                          <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-slate-600 sm:text-xs sm:line-clamp-3">
                            {subject.shortDescription}
                          </p>
                        </div>

                        <div className="mt-3.5 sm:mt-5">
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-100 pt-2.5 text-[10px] font-medium text-slate-500 tabular-nums sm:pt-3 sm:text-xs">
                            <span className="inline-flex items-center gap-1">
                              <Layers className="h-3 w-3 text-slate-400 sm:h-3.5 sm:w-3.5" />
                              {subject.unitCount}{" "}
                              {subject.unitCount === 1 ? "Unit" : "Units"}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <BookMarked className="h-3 w-3 text-slate-400 sm:h-3.5 sm:w-3.5" />
                              {hasTopics
                                ? `${subject.topicCount} ${
                                    subject.topicCount === 1
                                      ? "Topic"
                                      : "Topics"
                                  }`
                                : "Syllabus"}
                            </span>
                          </div>

                          <div
                            className={`mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold sm:mt-3 sm:text-xs ${style.cta}`}
                          >
                            <span>
                              {hasTopics ? "Start Learning" : "View Syllabus"}
                            </span>
                            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-1" />
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* SECTION 3: Reviewed Community Study Guides */}
        {(guidesLoading || guidesError || guides.length > 0) && (
          <section
            id="community-guides"
            aria-label="Reviewed Community Study Guides"
            className="mt-9 sm:mt-12"
          >
            <div className="mb-3.5 flex flex-col gap-3 sm:mb-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <h2 className="text-base font-bold tracking-tight text-[#141413] sm:text-xl">
                  {activeDepartment
                    ? `${activeDepartment.shortName} Study Guides`
                    : "Reviewed Educator Guides"}
                </h2>
                <p className="text-[11px] text-[#6B6B66] sm:text-xs">
                  Editorially verified articles written by BodhSetu educators
                  and students
                </p>
              </div>

              {filteredGuides.length > 1 && (
                <div className="inline-flex self-start rounded-xl border border-[#E4E4E0] bg-white p-1 sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setGuideSort("latest")}
                    className={`bs-press rounded-lg px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                      guideSort === "latest"
                        ? "bg-[#141413] text-white"
                        : "text-[#52524E] hover:text-[#141413]"
                    }`}
                  >
                    Latest
                  </button>
                  <button
                    type="button"
                    onClick={() => setGuideSort("popular")}
                    className={`bs-press rounded-lg px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                      guideSort === "popular"
                        ? "bg-[#141413] text-white"
                        : "text-[#52524E] hover:text-[#141413]"
                    }`}
                  >
                    Most Read
                  </button>
                </div>
              )}
            </div>

            {guidesLoading ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 sm:gap-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-[#E4E4E0] bg-white p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex justify-between gap-2">
                      <div className="h-5 w-28 rounded-md bs-shimmer-light" />
                      <div className="h-5 w-16 rounded-md bs-shimmer-light" />
                    </div>
                    <div className="h-5 w-4/5 rounded bs-shimmer-light" />
                    <div className="h-3.5 w-full rounded bs-shimmer-light" />
                    <div className="pt-3 border-t border-[#EFEFEC] flex items-center justify-between">
                      <div className="h-5 w-24 rounded bs-shimmer-light" />
                      <div className="h-4 w-12 rounded bs-shimmer-light" />
                    </div>
                  </div>
                ))}
              </div>
            ) : guidesError && guides.length === 0 ? (
              <div className="bs-fade-up rounded-2xl border border-[#E4E4E0] bg-white px-5 py-7 text-center">
                <AlertCircle className="mx-auto h-5 w-5 text-amber-600 mb-2" />
                <p className="text-xs font-semibold text-[#141413]">
                  Educator guides abhi load nahi ho paaye.
                </p>
                <button
                  type="button"
                  onClick={handleRetryGuides}
                  className="bs-press mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#141413] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#2A2A27] cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Retry Loading Guides
                </button>
              </div>
            ) : filteredGuides.length === 0 ? (
              <div className="bs-fade-up rounded-2xl border border-dashed border-[#D6D6CF] bg-white px-5 py-8 text-center">
                <p className="text-sm font-bold text-[#141413]">
                  No educator guides matched this filter yet
                </p>
                <p className="mt-1 text-xs text-[#6B6B66]">
                  {normalizedQuery
                    ? `No published guide matched "${query.trim()}".`
                    : "Be the first educator to publish a guide in this track."}
                </p>
                <Link
                  href="/creator-studio"
                  className="bs-press mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#141413] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2A2A27]"
                >
                  <FileEdit className="h-3.5 w-3.5" />
                  Write a Guide
                </Link>
              </div>
            ) : (
              <div
                key={`guides-${selectedDept}-${guideSort}-${normalizedQuery}`}
                className="bs-fade-up grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 sm:gap-4"
              >
                {filteredGuides.map((guide) => {
                  const diffClass =
                    DIFFICULTY_STYLES[guide.difficulty] ||
                    DIFFICULTY_STYLES.Beginner;
                  const authorHandle =
                    guide.author?.handle &&
                    SAFE_HANDLE_RE.test(guide.author.handle)
                      ? guide.author.handle
                      : null;
                  const authorName =
                    guide.author?.display_name || "BodhSetu Educator";
                  const authorAvatar =
                    isSafeHttpUrl(guide.author?.avatar_url) &&
                    !brokenAvatars[guide.id]
                      ? guide.author!.avatar_url!
                      : null;

                  return (
                    <article
                      key={guide.id}
                      className="group flex flex-col justify-between rounded-2xl border border-[#E4E4E0] bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(20,20,19,0.03)] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#00796B] hover:shadow-md"
                    >
                      <div>
                        {/* Subject + Difficulty Pills */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex max-w-[72%] items-center gap-1 truncate rounded-md border border-[#E4E4E0] bg-[#FAFAF8] px-2 py-0.5 text-[10px] font-bold text-[#141413]">
                            <Layers className="h-3 w-3 shrink-0 text-[#52524E]" />
                            <span className="truncate">
                              {guide.subject_title} · Unit {guide.unit_number}
                            </span>
                          </span>
                          <span
                            className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-semibold ${diffClass}`}
                          >
                            {guide.difficulty}
                          </span>
                        </div>

                        {/* Title + Summary -> Guide Detail Page */}
                        <Link
                          href={`/guide/${guide.slug}`}
                          className="mt-3 block outline-none focus-visible:underline"
                        >
                          <h3 className="text-sm font-bold leading-snug text-[#141413] transition-colors group-hover:text-[#00796B] sm:text-base line-clamp-2">
                            {guide.title}
                          </h3>
                          {guide.summary && (
                            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#52524E]">
                              {guide.summary}
                            </p>
                          )}
                        </Link>
                      </div>

                      {/* Author Attribution Strip + Read Metrics */}
                      <div className="mt-4 space-y-3 border-t border-[#EFEFEC] pt-3">
                        <div className="flex items-center justify-between gap-2">
                          {authorHandle ? (
                            <Link
                              href={`/creator/${authorHandle}`}
                              className="flex min-w-0 items-center gap-2 rounded-lg transition hover:opacity-80"
                            >
                              <span className="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#141413] text-[10px] font-bold text-white">
                                {authorAvatar ? (
                                  /* eslint-disable-next-line @next/next/no-img-element */
                                  <img
                                    src={authorAvatar}
                                    alt={authorName}
                                    referrerPolicy="no-referrer"
                                    onError={() =>
                                      setBrokenAvatars((prev) => ({
                                        ...prev,
                                        [guide.id]: true,
                                      }))
                                    }
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  authorName.charAt(0).toUpperCase()
                                )}
                              </span>
                              <span className="flex min-w-0 items-center gap-1">
                                <span className="truncate text-xs font-semibold text-[#141413]">
                                  {authorName}
                                </span>
                                {guide.author?.is_verified && (
                                  <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                                )}
                              </span>
                            </Link>
                          ) : (
                            <span className="truncate text-xs font-semibold text-[#52524E]">
                              {authorName}
                            </span>
                          )}

                          <Link
                            href={`/guide/${guide.slug}`}
                            className="inline-flex shrink-0 items-center gap-0.5 text-xs font-semibold text-[#141413] hover:text-[#00796B]"
                          >
                            Read
                            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-1" />
                          </Link>
                        </div>

                        <div className="flex items-center gap-3 text-[11px] font-medium text-[#6B6B66] tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3 text-[#7A7A74]" />
                            {guide.reading_time_mins} min
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Eye className="h-3 w-3 text-[#7A7A74]" />
                            {guide.views_count.toLocaleString("en-IN")} reads
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <ThumbsUp className="h-3 w-3 text-[#7A7A74]" />
                            {guide.helpful_count.toLocaleString("en-IN")}
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Subtle Editorial Educator Callout */}
            <div className="mt-6 flex flex-col items-start justify-between gap-3 rounded-2xl border border-[#E4E4E0] bg-white px-4 py-4 sm:flex-row sm:items-center sm:px-5">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#141413] sm:text-sm">
                  Teach a subject you know well on BodhSetu Topics
                </p>
                <p className="mt-0.5 text-[11px] text-[#6B6B66] sm:text-xs">
                  Submit structured study guides for editorial review and earn
                  70% net AdSense share via UPI.
                </p>
              </div>
              <Link
                href="/creator-studio"
                className="group bs-press inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#141413] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#2A2A27]"
              >
                <FileEdit className="h-3.5 w-3.5" />
                <span>Open Creator Studio</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-white/75 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </section>
        )}
      </div>
    </>
  );
}