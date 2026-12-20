"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Eye,
  EyeOff,
  FileEdit,
  Globe,
  IndianRupee,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  User,
  Users,
  Wallet,
} from "lucide-react";
import Navbar from "../components/Navbar";
import TiptapEditor, { EMPTY_TIPTAP_DOC } from "../components/TiptapEditor";
import TiptapRenderer, { type TiptapNode } from "../components/TiptapRenderer";

const API_BASE = "https://api.bodhsetu.in";
const DEFAULT_SITE_ORIGIN = "https://bodhsetu.in";
const SAFE_HANDLE_RE = /^[a-z0-9_]{3,28}$/;

const DEPARTMENTS = [
  { slug: "core-cs", label: "Core CS Subjects" },
  { slug: "web-dev", label: "Web & App Dev" },
  { slug: "ai-data", label: "AI, ML & Data Science" },
  { slug: "cloud-devops", label: "Cloud & Systems" },
  { slug: "maths", label: "Engineering Maths" },
  { slug: "dsa-coding", label: "DSA & Languages" },
];

const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"] as const;

const BANNER_OPTIONS = [
  { id: "slate", label: "Charcoal", swatch: "bg-zinc-900" },
  { id: "emerald", label: "Forest", swatch: "bg-emerald-900" },
  { id: "teal", label: "Pine", swatch: "bg-teal-900" },
  { id: "blue", label: "Navy", swatch: "bg-slate-800" },
  { id: "amber", label: "Ochre", swatch: "bg-amber-900" },
];

const ADMIN_STATUS_FILTERS = [
  { id: "all", label: "All" },
  { id: "published", label: "Published" },
  { id: "pending_review", label: "Pending" },
  { id: "draft", label: "Draft" },
  { id: "changes_requested", label: "Changes" },
  { id: "rejected", label: "Rejected" },
] as const;

type StudioTab = "overview" | "write" | "earnings" | "profile" | "admin";
type AdminStatusFilter = (typeof ADMIN_STATUS_FILTERS)[number]["id"];

interface AuthState {
  checked: boolean;
  authenticated: boolean;
  email: string | null;
  is_admin: boolean;
  is_creator: boolean;
  creator_handle: string | null;
}

interface ArticleSummary {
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
  status: string;
  review_note: string;
  views_count: number;
  helpful_count: number;
  published_at: string | null;
  updated_at: string | null;
  author?: {
    handle: string;
    display_name: string;
  } | null;
  content_json?: TiptapNode;
}

interface StudioOverview {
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
    email: string;
    status: string;
  };
  analytics: {
    total_guides: number;
    published_guides: number;
    pending_review: number;
    total_verified_reads: number;
    views_last_28_days: number;
    views_current_month: number;
    profile_visits?: number;
    profile_visits_28d?: number;
    total_helpful: number;
  };
  monetization: {
    revenue_share_percent: number;
    min_payout_threshold_inr: number;
    pending_balance_inr: number;
    total_paid_inr: number;
    payout_profile: {
      configured: boolean;
      account_holder_name: string;
      upi_masked: string;
      pan_masked: string;
      in_48h_security_hold: boolean;
      hold_until: string | null;
    };
    payout_history: {
      id: number;
      month_key: string;
      verified_views: number;
      creator_share_70_inr: number;
      status: string;
      utr_reference: string | null;
      paid_at: string | null;
    }[];
  };
  articles: ArticleSummary[];
}

interface AdminCreatorRow {
  id: number;
  email: string;
  handle: string;
  display_name: string;
  status: string;
  is_verified: boolean;
  profile_visits?: number;
  upi_configured: boolean;
  upi_masked: string;
  in_48h_hold: boolean;
  hold_until?: string | null;
}

interface AdminPendingPayout {
  ledger_id: number;
  month_key: string;
  creator_handle: string;
  creator_name: string;
  creator_email: string;
  verified_views: number;
  creator_share_70_inr: number;
  status: string;
  account_holder_name: string;
  upi_id: string | null;
  upi_masked: string;
  in_48h_hold: boolean;
  hold_until: string | null;
}

interface AdminEditContext {
  id: number;
  authorName: string;
  authorHandle: string;
  status: string;
}

function getStatusPill(status: string) {
  switch (status) {
    case "published":
    case "paid":
    case "active":
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case "pending_review":
    case "ready_to_pay":
    case "invited":
      return "border-amber-200 bg-amber-50 text-amber-900";
    case "changes_requested":
    case "hold_48h":
      return "border-orange-200 bg-orange-50 text-orange-900";
    case "rejected":
    case "suspended":
      return "border-red-200 bg-red-50 text-red-800";
    default:
      return "border-[#E4E4E0] bg-[#F7F7F5] text-[#52524E]";
  }
}

function formatStatusLabel(status: string) {
  return status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function CreatorStudioPage() {
  const [siteOrigin, setSiteOrigin] = useState(DEFAULT_SITE_ORIGIN);
  const [token, setToken] = useState<string | null>(null);
  const [auth, setAuth] = useState<AuthState>({
    checked: false,
    authenticated: false,
    email: null,
    is_admin: false,
    is_creator: false,
    creator_handle: null,
  });

  const [activeTab, setActiveTab] = useState<StudioTab>("overview");
  const [overview, setOverview] = useState<StudioOverview | null>(null);
  const [overviewLoading, setOverviewLoading] = useState(false);
  const [notice, setNotice] = useState<{
    kind: "ok" | "error";
    text: string;
  } | null>(null);
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Writer State (Shared by Creator Self-Write & Admin Super-Edit)
  const [editingArticleId, setEditingArticleId] = useState<number | null>(null);
  const [adminEditContext, setAdminEditContext] =
    useState<AdminEditContext | null>(null);
  const [editorVersion, setEditorVersion] = useState(0);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [articleTitle, setArticleTitle] = useState("");
  const [articleDept, setArticleDept] = useState("core-cs");
  const [articleSubjectTitle, setArticleSubjectTitle] = useState("");
  const [articleSubjectSlug, setArticleSubjectSlug] = useState("");
  const [articleUnit, setArticleUnit] = useState(1);
  const [articleDifficulty, setArticleDifficulty] = useState<string>("Beginner");
  const [articleReadMins, setArticleReadMins] = useState(6);
  const [articleSummary, setArticleSummary] = useState("");
  const [articleContent, setArticleContent] =
    useState<TiptapNode>(EMPTY_TIPTAP_DOC);
  const [savingArticle, setSavingArticle] = useState(false);

  // 1-Click Self-Onboarding State
  const [onboardName, setOnboardName] = useState("");
  const [onboardHandle, setOnboardHandle] = useState("");
  const [onboardCollege, setOnboardCollege] = useState("");
  const [onboardExpertise, setOnboardExpertise] = useState("");
  const [onboarding, setOnboarding] = useState(false);

  // Profile Form State
  const [profName, setProfName] = useState("");
  const [profHandle, setProfHandle] = useState("");
  const [profBio, setProfBio] = useState("");
  const [profCollege, setProfCollege] = useState("");
  const [profExpertise, setProfExpertise] = useState("");
  const [profAvatar, setProfAvatar] = useState("");
  const [profBanner, setProfBanner] = useState("slate");
  const [profGithub, setProfGithub] = useState("");
  const [profLinkedin, setProfLinkedin] = useState("");
  const [profYoutube, setProfYoutube] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // Payout Form State
  const [upiHolder, setUpiHolder] = useState("");
  const [upiId, setUpiId] = useState("");
  const [panNumber, setPanNumber] = useState("");
  const [savingPayout, setSavingPayout] = useState(false);

  // Admin Desk State
  const [adminCreators, setAdminCreators] = useState<AdminCreatorRow[]>([]);
  const [reviewQueue, setReviewQueue] = useState<ArticleSummary[]>([]);
  const [allAdminArticles, setAllAdminArticles] = useState<ArticleSummary[]>(
    []
  );
  const [pendingPayouts, setPendingPayouts] = useState<AdminPendingPayout[]>(
    []
  );
  const [adminArticleFilter, setAdminArticleFilter] =
    useState<AdminStatusFilter>("all");
  const [adminArticleQuery, setAdminArticleQuery] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [busyArticleId, setBusyArticleId] = useState<number | null>(null);
  const [busyCreatorId, setBusyCreatorId] = useState<number | null>(null);

  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [inviteHandle, setInviteHandle] = useState("");
  const [inviting, setInviting] = useState(false);

  const [previewArticle, setPreviewArticle] = useState<ArticleSummary | null>(
    null
  );
  const [reviewNote, setReviewNote] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  const [poolMonth, setPoolMonth] = useState("");
  const [poolRevenue, setPoolRevenue] = useState("");
  const [calculatingPool, setCalculatingPool] = useState(false);

  const [utrMap, setUtrMap] = useState<Record<number, string>>({});
  const [copiedUpiId, setCopiedUpiId] = useState<number | null>(null);

  const flash = useCallback((kind: "ok" | "error", text: string) => {
    setNotice({ kind, text });
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => {
      setNotice(null);
    }, 5500);
  }, []);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const loadCreatorOverview = useCallback(async (authToken: string) => {
    setOverviewLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/creator/studio/overview`, {
        headers: { Authorization: `Bearer ${authToken}` },
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = (await res.json().catch(() => null)) as StudioOverview | null;
      if (!data) return;

      setOverview(data);
      setProfName(data.creator.display_name || "");
      setProfHandle(data.creator.handle || "");
      setProfBio(data.creator.bio || "");
      setProfCollege(data.creator.college || "");
      setProfExpertise(data.creator.expertise || "");
      setProfAvatar(data.creator.avatar_url || "");
      setProfBanner(data.creator.banner_color || "slate");
      setProfGithub(data.creator.social_links?.github || "");
      setProfLinkedin(data.creator.social_links?.linkedin || "");
      setProfYoutube(data.creator.social_links?.youtube || "");
      setUpiHolder(data.monetization.payout_profile.account_holder_name || "");
    } finally {
      setOverviewLoading(false);
    }
  }, []);

  const loadAdminDesk = useCallback(async (authToken: string) => {
    const headers = { Authorization: `Bearer ${authToken}` };
    try {
      const [creatorsRes, queueRes, allArticlesRes, payoutsRes] =
        await Promise.all([
          fetch(`${API_BASE}/api/admin/creators/list`, {
            headers,
            cache: "no-store",
          }),
          fetch(`${API_BASE}/api/admin/articles/review-queue`, {
            headers,
            cache: "no-store",
          }),
          fetch(`${API_BASE}/api/admin/articles/all?limit=150`, {
            headers,
            cache: "no-store",
          }),
          fetch(`${API_BASE}/api/admin/payouts/pending`, {
            headers,
            cache: "no-store",
          }),
        ]);

      if (creatorsRes.ok) {
        const d = await creatorsRes.json().catch(() => null);
        setAdminCreators(d?.creators || []);
      }
      if (queueRes.ok) {
        const d = await queueRes.json().catch(() => null);
        setReviewQueue(d?.queue || []);
      }
      if (allArticlesRes.ok) {
        const d = await allArticlesRes.json().catch(() => null);
        setAllAdminArticles(d?.articles || []);
      }
      if (payoutsRes.ok) {
        const d = await payoutsRes.json().catch(() => null);
        setPendingPayouts(d?.pending_payouts || []);
      }
    } catch {
      // Ignore transient admin fetch failure
    }
  }, []);

  // Bootstrap auth session, origin, current month & optional OAuth redirect token
  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      const now = new Date();
      const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
        2,
        "0"
      )}`;
      if (!cancelled) {
        setPoolMonth(ym);
        if (typeof window !== "undefined" && window.location.origin) {
          setSiteOrigin(window.location.origin);
        }
      }

      let activeToken: string | null = null;
      try {
        const params = new URLSearchParams(window.location.search);
        const tokenParam = params.get("token");
        const emailParam = params.get("email");
        if (tokenParam) {
          localStorage.setItem("bodhsetu_auth_token", tokenParam);
          if (emailParam) {
            localStorage.setItem("bodhsetu_user_email", emailParam);
          }
          window.history.replaceState({}, "", window.location.pathname);
        }
        activeToken = localStorage.getItem("bodhsetu_auth_token");
      } catch {
        activeToken = null;
      }

      if (!activeToken) {
        if (!cancelled) {
          setAuth({
            checked: true,
            authenticated: false,
            email: null,
            is_admin: false,
            is_creator: false,
            creator_handle: null,
          });
        }
        return;
      }

      if (!cancelled) setToken(activeToken);

      try {
        const res = await fetch(`${API_BASE}/api/auth/me`, {
          headers: { Authorization: `Bearer ${activeToken}` },
          cache: "no-store",
        });
        const data = await res.json().catch(() => null);
        if (cancelled) return;

        const nextAuth: AuthState = {
          checked: true,
          authenticated: Boolean(data?.authenticated),
          email: data?.email || null,
          is_admin: Boolean(data?.is_admin),
          is_creator: Boolean(data?.is_creator),
          creator_handle: data?.creator_handle || null,
        };
        setAuth(nextAuth);

        if (nextAuth.is_creator) {
          await loadCreatorOverview(activeToken);
        } else if (nextAuth.is_admin) {
          setActiveTab("admin");
        }
        if (nextAuth.is_admin) {
          await loadAdminDesk(activeToken);
        }
      } catch {
        if (!cancelled) {
          setAuth({
            checked: true,
            authenticated: false,
            email: null,
            is_admin: false,
            is_creator: false,
            creator_handle: null,
          });
        }
      }
    }

    bootstrap();
    return () => {
      cancelled = true;
    };
  }, [loadCreatorOverview, loadAdminDesk]);

  const handleSignOut = () => {
    try {
      localStorage.removeItem("bodhsetu_auth_token");
      localStorage.removeItem("bodhsetu_user_email");
    } catch {
      // Ignore storage errors
    }
    setToken(null);
    setOverview(null);
    setAdminEditContext(null);
    setAuth({
      checked: true,
      authenticated: false,
      email: null,
      is_admin: false,
      is_creator: false,
      creator_handle: null,
    });
    window.dispatchEvent(new Event("bodhsetu-auth-logout"));
  };

  // Sync instant logout when triggered from Navbar dropdown or mobile drawer
  useEffect(() => {
    const onLogout = () => {
      setToken(null);
      setOverview(null);
      setAdminEditContext(null);
      setAuth({
        checked: true,
        authenticated: false,
        email: null,
        is_admin: false,
        is_creator: false,
        creator_handle: null,
      });
    };
    window.addEventListener("bodhsetu-auth-logout", onLogout);
    return () => window.removeEventListener("bodhsetu-auth-logout", onLogout);
  }, []);

  const handleSelfOnboard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      flash(
        "error",
        "Session expire ho gaya hai. Kripya Google se dobara sign in karein."
      );
      return;
    }

    const cleanName = onboardName.trim();
    const cleanHandle = onboardHandle.trim().toLowerCase().replace(/^@/, "");

    if (cleanName.length < 2) {
      flash("error", "Your Name kam se kam 2 characters ka hona chahiye.");
      return;
    }

    if (cleanHandle && !SAFE_HANDLE_RE.test(cleanHandle)) {
      flash(
        "error",
        "Handle mein sirf 3–28 lowercase letters (a-z), numbers (0-9) ya underscore (_) likhein — space ya symbols nahi."
      );
      return;
    }

    setOnboarding(true);
    try {
      const res = await fetch(`${API_BASE}/api/creator/onboard`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          display_name: cleanName,
          handle: cleanHandle || null,
          college: onboardCollege.trim(),
          expertise: onboardExpertise.trim(),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        if (res.status === 404) {
          flash(
            "error",
            "Onboarding API (/api/creator/onboard) abhi live nahi hai. Backend deploy hone ke baad try karein."
          );
          return;
        }
        if (res.status === 409) {
          flash(
            "error",
            `@${cleanHandle} pehle se liya gaya hai. Koi aur handle try karein ya blank chhod dein.`
          );
          return;
        }
        flash(
          "error",
          data?.detail || `Profile create nahi ho payi (HTTP ${res.status}).`
        );
        return;
      }
      setAuth((prev) => ({
        ...prev,
        is_creator: true,
        creator_handle: data?.creator?.handle || prev.creator_handle,
      }));
      await loadCreatorOverview(token);
      setActiveTab("write");
      flash("ok", "Educator profile ready! Start writing your first guide.");
    } catch {
      flash(
        "error",
        "Network error — internet ya API server check karke dobara try karein."
      );
    } finally {
      setOnboarding(false);
    }
  };

  const startNewArticle = () => {
    setAdminEditContext(null);
    setEditingArticleId(null);
    setArticleTitle("");
    setArticleDept("core-cs");
    setArticleSubjectTitle("");
    setArticleSubjectSlug("");
    setArticleUnit(1);
    setArticleDifficulty("Beginner");
    setArticleReadMins(6);
    setArticleSummary("");
    setArticleContent(EMPTY_TIPTAP_DOC);
    setDetailsOpen(false);
    setEditorVersion((v) => v + 1);
    setActiveTab("write");
  };

  const openArticleForEdit = async (articleId: number) => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/api/creator/articles/${articleId}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data) {
        flash("error", data?.detail || "Could not load draft.");
        return;
      }
      setAdminEditContext(null);
      setEditingArticleId(data.id);
      setArticleTitle(data.title || "");
      setArticleDept(data.department_slug || "core-cs");
      setArticleSubjectTitle(data.subject_title || "");
      setArticleSubjectSlug(data.subject_slug || "");
      setArticleUnit(data.unit_number || 1);
      setArticleDifficulty(data.difficulty || "Beginner");
      setArticleReadMins(data.reading_time_mins || 5);
      setArticleSummary(data.summary || "");
      setArticleContent(data.content_json || EMPTY_TIPTAP_DOC);
      setDetailsOpen(false);
      setEditorVersion((v) => v + 1);
      setActiveTab("write");
    } catch {
      flash("error", "Network error while loading draft.");
    }
  };

  // Admin: Open ANY student's guide directly inside Tiptap Editor
  const openArticleForAdminEdit = async (articleId: number) => {
    if (!token || !auth.is_admin) return;
    setBusyArticleId(articleId);
    try {
      const res = await fetch(`${API_BASE}/api/admin/articles/${articleId}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data) {
        flash("error", data?.detail || "Could not load guide for admin edit.");
        return;
      }
      setPreviewArticle(null);
      setEditingArticleId(data.id);
      setAdminEditContext({
        id: data.id,
        authorName: data.author?.display_name || "Creator",
        authorHandle: data.author?.handle || "",
        status: data.status || "draft",
      });
      setArticleTitle(data.title || "");
      setArticleDept(data.department_slug || "core-cs");
      setArticleSubjectTitle(data.subject_title || "");
      setArticleSubjectSlug(data.subject_slug || "");
      setArticleUnit(data.unit_number || 1);
      setArticleDifficulty(data.difficulty || "Beginner");
      setArticleReadMins(data.reading_time_mins || 5);
      setArticleSummary(data.summary || "");
      setArticleContent(data.content_json || EMPTY_TIPTAP_DOC);
      setDetailsOpen(false);
      setEditorVersion((v) => v + 1);
      setActiveTab("write");
    } catch {
      flash("error", "Network error while loading guide.");
    } finally {
      setBusyArticleId(null);
    }
  };

  const handleSaveArticle = async (submitForReview: boolean) => {
    if (!token) return;
    if (articleTitle.trim().length < 5) {
      flash("error", "Guide Title kam se kam 5 characters ka likhein.");
      return;
    }
    if (articleSubjectTitle.trim().length < 2) {
      setDetailsOpen(true);
      flash("error", "Guide Details mein Subject Name zaroor bharein.");
      return;
    }

    setSavingArticle(true);
    const derivedSlug =
      articleSubjectSlug.trim() ||
      articleSubjectTitle
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    const payload = {
      department_slug: articleDept,
      subject_slug: derivedSlug || "general",
      subject_title: articleSubjectTitle.trim(),
      unit_number: Number(articleUnit) || 1,
      title: articleTitle.trim(),
      summary: articleSummary.trim(),
      difficulty: articleDifficulty,
      reading_time_mins: Number(articleReadMins) || 5,
      content_json: articleContent,
      submit_for_review: submitForReview,
    };

    try {
      const url = editingArticleId
        ? `${API_BASE}/api/creator/articles/${editingArticleId}`
        : `${API_BASE}/api/creator/articles`;
      const method = editingArticleId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        flash("error", data?.detail || "Could not save guide.");
        return;
      }

      if (data?.article?.id) setEditingArticleId(data.article.id);
      flash(
        "ok",
        submitForReview
          ? "Guide submitted for editorial review."
          : "Draft saved safely."
      );
      await loadCreatorOverview(token);
      if (auth.is_admin) await loadAdminDesk(token);
      if (submitForReview) setActiveTab("overview");
    } catch {
      flash("error", "Network error while saving guide.");
    } finally {
      setSavingArticle(false);
    }
  };

  // Admin: Save edited guide (preserve author credit) with target status
  const handleAdminSaveArticle = async (targetStatus?: string) => {
    if (!token || !adminEditContext) return;
    if (articleTitle.trim().length < 5) {
      flash("error", "Guide Title kam se kam 5 characters ka likhein.");
      return;
    }
    if (articleSubjectTitle.trim().length < 2) {
      setDetailsOpen(true);
      flash("error", "Guide Details mein Subject Name zaroor bharein.");
      return;
    }

    setSavingArticle(true);
    const derivedSlug =
      articleSubjectSlug.trim() ||
      articleSubjectTitle
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    const payload = {
      department_slug: articleDept,
      subject_slug: derivedSlug || "general",
      subject_title: articleSubjectTitle.trim(),
      unit_number: Number(articleUnit) || 1,
      title: articleTitle.trim(),
      summary: articleSummary.trim(),
      difficulty: articleDifficulty,
      reading_time_mins: Number(articleReadMins) || 5,
      content_json: articleContent,
      status: targetStatus || adminEditContext.status,
    };

    try {
      const res = await fetch(
        `${API_BASE}/api/admin/articles/${adminEditContext.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        flash("error", data?.detail || "Could not update guide.");
        return;
      }

      flash(
        "ok",
        targetStatus === "published"
          ? "Guide improved and published live."
          : data?.message || "Guide updated."
      );
      setAdminEditContext(null);
      setEditingArticleId(null);
      await loadAdminDesk(token);
      if (auth.is_creator) await loadCreatorOverview(token);
      setActiveTab("admin");
    } catch {
      flash("error", "Network error while updating guide.");
    } finally {
      setSavingArticle(false);
    }
  };

  const handleAdminChangeArticleStatus = async (
    articleId: number,
    status: "published" | "draft" | "rejected"
  ) => {
    if (!token) return;
    setBusyArticleId(articleId);
    try {
      const res = await fetch(
        `${API_BASE}/api/admin/articles/${articleId}/status`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status, review_note: "" }),
        }
      );
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        flash("error", data?.detail || "Status update failed.");
        return;
      }
      flash("ok", data?.message || `Status updated to ${status}.`);
      await loadAdminDesk(token);
      if (auth.is_creator) await loadCreatorOverview(token);
    } catch {
      flash("error", "Network error changing article status.");
    } finally {
      setBusyArticleId(null);
    }
  };

  const handleAdminDeleteArticle = async (articleId: number) => {
    if (!token) return;
    setBusyArticleId(articleId);
    try {
      const res = await fetch(`${API_BASE}/api/admin/articles/${articleId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        flash("error", data?.detail || "Could not delete article.");
        return;
      }
      setConfirmDeleteId(null);
      flash("ok", "Guide deleted permanently.");
      await loadAdminDesk(token);
      if (auth.is_creator) await loadCreatorOverview(token);
    } catch {
      flash("error", "Network error deleting guide.");
    } finally {
      setBusyArticleId(null);
    }
  };

  const handleAdminManageCreator = async (
    creatorId: number,
    patch: { is_verified?: boolean; status?: "active" | "suspended" }
  ) => {
    if (!token) return;
    setBusyCreatorId(creatorId);
    try {
      const res = await fetch(
        `${API_BASE}/api/admin/creators/${creatorId}/manage`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(patch),
        }
      );
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        flash("error", data?.detail || "Could not update creator.");
        return;
      }
      flash("ok", data?.message || "Creator updated.");
      await loadAdminDesk(token);
    } catch {
      flash("error", "Network error updating creator.");
    } finally {
      setBusyCreatorId(null);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    const cleanHandle = profHandle.trim().toLowerCase().replace(/^@/, "");
    if (!SAFE_HANDLE_RE.test(cleanHandle)) {
      flash(
        "error",
        "Public Handle 3–28 characters (a-z, 0-9, _) hona chahiye."
      );
      return;
    }

    setSavingProfile(true);
    try {
      const res = await fetch(`${API_BASE}/api/creator/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          display_name: profName.trim(),
          handle: cleanHandle,
          bio: profBio.trim(),
          college: profCollege.trim(),
          expertise: profExpertise.trim(),
          avatar_url: profAvatar.trim() || null,
          banner_color: profBanner,
          social_links: {
            github: profGithub.trim(),
            linkedin: profLinkedin.trim(),
            youtube: profYoutube.trim(),
          },
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        flash("error", data?.detail || "Could not update profile.");
        return;
      }
      flash("ok", "Public educator profile updated.");
      await loadCreatorOverview(token);
    } catch {
      flash("error", "Network error while updating profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePayout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSavingPayout(true);
    try {
      const res = await fetch(`${API_BASE}/api/creator/payout-profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          account_holder_name: upiHolder.trim(),
          upi_id: upiId.trim(),
          pan_number: panNumber.trim() || null,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        flash("error", data?.detail || "Could not save UPI details.");
        return;
      }
      setUpiId("");
      setPanNumber("");
      flash("ok", data?.message || "Encrypted UPI details saved.");
      await loadCreatorOverview(token);
    } catch {
      flash("error", "Network error while saving payout details.");
    } finally {
      setSavingPayout(false);
    }
  };

  // Admin Handlers
  const handleInviteCreator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const targetEmail = inviteEmail.trim().toLowerCase();
    setInviting(true);
    try {
      const res = await fetch(`${API_BASE}/api/admin/creators/invite`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          email: targetEmail,
          display_name: inviteName.trim(),
          handle: inviteHandle.trim() || null,
          is_verified: true,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        flash("error", data?.detail || "Invite failed.");
        return;
      }
      setInviteEmail("");
      setInviteName("");
      setInviteHandle("");
      flash("ok", data?.message || "Creator invited.");
      await loadAdminDesk(token);

      if (auth.email && targetEmail === auth.email.toLowerCase()) {
        setAuth((prev) => ({
          ...prev,
          is_creator: true,
          creator_handle: data?.creator?.handle || prev.creator_handle,
        }));
        await loadCreatorOverview(token);
      }
    } catch {
      flash("error", "Network error while inviting creator.");
    } finally {
      setInviting(false);
    }
  };

  const handleReviewDecision = async (
    articleId: number,
    decision: "approve" | "changes_requested" | "reject"
  ) => {
    if (!token) return;
    setReviewSubmitting(true);
    try {
      const res = await fetch(
        `${API_BASE}/api/admin/articles/${articleId}/review`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ decision, review_note: reviewNote.trim() }),
        }
      );
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        flash("error", data?.detail || "Review action failed.");
        return;
      }
      setPreviewArticle(null);
      setReviewNote("");
      flash("ok", data?.message || "Editorial decision saved.");
      await loadAdminDesk(token);
      if (auth.is_creator) await loadCreatorOverview(token);
    } catch {
      flash("error", "Network error during review.");
    } finally {
      setReviewSubmitting(false);
    }
  };

  const handleCalculatePool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const rev = Number(poolRevenue);
    if (!Number.isFinite(rev) || rev < 0) {
      flash("error", "Enter a valid AdSense net revenue in INR.");
      return;
    }
    setCalculatingPool(true);
    try {
      const res = await fetch(
        `${API_BASE}/api/admin/monetization/calculate-pool`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            month_key: poolMonth,
            total_adsense_inr: rev,
            notes: "Finalized monthly AdSense 70% pool",
          }),
        }
      );
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        flash("error", data?.detail || "Pool calculation failed.");
        return;
      }
      flash(
        "ok",
        `Calculated ${data.month_key}: Effective RPM ₹${data.effective_rpm} across ${data.total_verified_views} verified reads.`
      );
      await loadAdminDesk(token);
      if (auth.is_creator) await loadCreatorOverview(token);
    } catch {
      flash("error", "Network error during pool calculation.");
    } finally {
      setCalculatingPool(false);
    }
  };

  const handleMarkPaid = async (ledgerId: number) => {
    if (!token) return;
    const utr = (utrMap[ledgerId] || "").trim();
    if (utr.length < 6) {
      flash("error", "Enter a valid UTR / Transaction ID (min 6 chars).");
      return;
    }
    try {
      const res = await fetch(
        `${API_BASE}/api/admin/payouts/${ledgerId}/mark-paid`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ utr_reference: utr }),
        }
      );
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        flash("error", data?.detail || "Could not mark payout as paid.");
        return;
      }
      flash("ok", `Payout settled with UTR ${utr}.`);
      await loadAdminDesk(token);
      if (auth.is_creator) await loadCreatorOverview(token);
    } catch {
      flash("error", "Network error updating payout.");
    }
  };

  const handleCopyUpi = async (ledgerId: number, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedUpiId(ledgerId);
      setTimeout(() => setCopiedUpiId(null), 1500);
    } catch {
      flash("error", "Could not copy UPI ID automatically.");
    }
  };

  const filteredAdminArticles = useMemo(() => {
    const q = adminArticleQuery.trim().toLowerCase();
    return allAdminArticles.filter((art) => {
      if (adminArticleFilter !== "all" && art.status !== adminArticleFilter) {
        return false;
      }
      if (!q) return true;
      return (
        art.title.toLowerCase().includes(q) ||
        art.subject_title.toLowerCase().includes(q) ||
        (art.author?.display_name || "").toLowerCase().includes(q) ||
        (art.author?.handle || "").toLowerCase().includes(q)
      );
    });
  }, [allAdminArticles, adminArticleFilter, adminArticleQuery]);

  const activeDeptLabel =
    DEPARTMENTS.find((d) => d.slug === articleDept)?.label || "Core CS";
  const detailsConfigured = articleSubjectTitle.trim().length >= 2;

  const googleLoginHref = `${API_BASE}/api/auth/google/login?origin=${encodeURIComponent(
    siteOrigin
  )}`;

  // Loading Skeleton
  if (!auth.checked) {
    return (
      <div className="min-h-screen bg-[#F7F7F5]">
        <Navbar />
        <div className="mx-auto max-w-5xl px-4 py-8 space-y-4">
          <div className="h-7 w-44 animate-pulse rounded-lg bg-[#E9E9E4]" />
          <div className="h-28 animate-pulse rounded-2xl border border-[#E4E4E0] bg-white" />
          <div className="h-44 animate-pulse rounded-2xl border border-[#E4E4E0] bg-white" />
        </div>
      </div>
    );
  }

  // Gate 1: Not Signed In
  if (!auth.authenticated) {
    return (
      <div className="min-h-screen bg-[#F7F7F5] text-[#141413]">
        <Navbar />
        <main className="mx-auto max-w-md px-4 py-14">
          <div className="rounded-2xl border border-[#E4E4E0] bg-white p-6 sm:p-8 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] text-[#141413]">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="mt-4 text-xl font-bold tracking-tight">
              BodhSetu Creator Studio
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#6B6B66] sm:text-sm">
              Sign in with your BodhSetu Google account to write study guides,
              track verified reads, and earn 70% AdSense UPI payouts.
            </p>
            <a
              href={googleLoginHref}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#141413] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#2A2A27]"
            >
              Continue with Google
            </a>
          </div>
        </main>
      </div>
    );
  }

  // Gate 2: Signed In, First-Time Educator Setup
  if (!auth.is_creator && !auth.is_admin) {
    return (
      <div className="min-h-screen bg-[#F7F7F5] text-[#141413]">
        <Navbar />
        <main className="mx-auto max-w-lg px-4 py-8 sm:py-12">
          <div className="rounded-2xl border border-[#E4E4E0] bg-white p-5 sm:p-7">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-900">
                <FileEdit className="h-3.5 w-3.5" />
                Educator Setup
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                className="text-[11px] font-semibold text-[#6B6B66] hover:text-[#141413] cursor-pointer"
              >
                Switch Account
              </button>
            </div>

            <h1 className="mt-4 text-xl font-bold tracking-tight sm:text-2xl">
              Create your educator profile
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-[#6B6B66] sm:text-sm">
              Write unit-wise CS &amp; engineering study guides. Approved guides
              earn{" "}
              <strong className="font-semibold text-[#141413]">
                70% net AdSense share
              </strong>{" "}
              via UPI.
            </p>

            {notice && (
              <div
                className={`mt-4 flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                  notice.kind === "error"
                    ? "border-red-200 bg-red-50 text-red-900"
                    : "border-emerald-200 bg-emerald-50 text-emerald-900"
                }`}
              >
                {notice.kind === "error" ? (
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-700" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-700" />
                )}
                <span>{notice.text}</span>
              </div>
            )}

            <form onSubmit={handleSelfOnboard} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#52524E]">
                  Your Name *
                </label>
                <input
                  required
                  type="text"
                  minLength={2}
                  value={onboardName}
                  onChange={(e) => setOnboardName(e.target.value)}
                  placeholder="e.g. Gulshan Kumar"
                  className="w-full rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3.5 py-2.5 text-base sm:text-sm font-medium outline-none focus:border-[#141413] focus:bg-white transition"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#52524E]">
                  Public Handle (optional)
                </label>
                <div className="flex items-center rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3.5 focus-within:border-[#141413] focus-within:bg-white transition">
                  <span className="text-xs font-semibold text-[#7A7A74]">@</span>
                  <input
                    type="text"
                    value={onboardHandle}
                    onChange={(e) =>
                      setOnboardHandle(
                        e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "")
                      )
                    }
                    placeholder="gulshan_cs"
                    className="w-full bg-transparent py-2.5 pl-1 font-mono text-base sm:text-sm outline-none"
                  />
                </div>
                <p className="mt-1 text-[11px] text-[#7A7A74]">
                  3–28 chars: a-z, 0-9, _ (no spaces). Blank chhodne par
                  auto-generate hoga.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#52524E]">
                    College / Institute
                  </label>
                  <input
                    type="text"
                    value={onboardCollege}
                    onChange={(e) => setOnboardCollege(e.target.value)}
                    placeholder="e.g. UIT-RGPV, Bhopal"
                    className="w-full rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3.5 py-2.5 text-base sm:text-sm outline-none focus:border-[#141413] focus:bg-white transition"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#52524E]">
                    Subjects You Teach
                  </label>
                  <input
                    type="text"
                    value={onboardExpertise}
                    onChange={(e) => setOnboardExpertise(e.target.value)}
                    placeholder="e.g. OS, DBMS, Data Science"
                    className="w-full rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3.5 py-2.5 text-base sm:text-sm outline-none focus:border-[#141413] focus:bg-white transition"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={onboarding}
                className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#141413] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#2A2A27] disabled:opacity-50 cursor-pointer active:scale-[0.98]"
              >
                <FileEdit className="h-4 w-4" />
                {onboarding ? "Setting up..." : "Create Profile & Open Editor"}
              </button>
            </form>

            <p className="mt-4 text-center text-[11px] text-[#8C8C85]">
              Signed in as {auth.email} · Guides are reviewed before publishing.
            </p>
          </div>
        </main>
      </div>
    );
  }

  const navTabs: {
    id: StudioTab;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
    visible: boolean;
  }[] = [
    {
      id: "overview",
      label: "Overview",
      Icon: BarChart3,
      visible: auth.is_creator,
    },
    { id: "write", label: "Write", Icon: FileEdit, visible: auth.is_creator },
    {
      id: "earnings",
      label: "Earnings",
      Icon: Wallet,
      visible: auth.is_creator,
    },
    { id: "profile", label: "Profile", Icon: User, visible: auth.is_creator },
    { id: "admin", label: "Admin", Icon: ShieldCheck, visible: auth.is_admin },
  ];

  const visibleTabs = navTabs.filter((t) => t.visible);

  return (
    <div className="min-h-screen bg-[#F7F7F5] pb-24 text-[#141413] lg:pb-12">
      <Navbar />

      {/* Notice Banner */}
      {notice && (
        <div className="mx-auto max-w-6xl px-3.5 pt-3.5 sm:px-6 lg:px-8">
          <div
            className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
              notice.kind === "ok"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-red-200 bg-red-50 text-red-900"
            }`}
          >
            {notice.kind === "ok" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-700" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-700" />
            )}
            <span>{notice.text}</span>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-6xl px-3.5 py-5 sm:px-6 lg:grid lg:grid-cols-12 lg:gap-7 lg:px-8 lg:py-8">
        {/* Desktop Left Navigation Rail */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-20 space-y-3.5">
            <div className="rounded-2xl border border-[#E4E4E0] bg-white p-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#141413] text-sm font-bold text-white">
                  {(overview?.creator.display_name || auth.email || "B")
                    .charAt(0)
                    .toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <span className="truncate text-sm font-bold text-[#141413]">
                      {overview?.creator.display_name || "Admin Desk"}
                    </span>
                    {overview?.creator.is_verified && (
                      <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-700" />
                    )}
                  </div>
                  <p className="truncate font-mono text-[11px] text-[#6B6B66]">
                    {overview?.creator.handle
                      ? `@${overview.creator.handle}`
                      : auth.email}
                  </p>
                </div>
              </div>

              {overview?.creator.handle && (
                <Link
                  href={`/creator/${overview.creator.handle}`}
                  className="mt-3.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] py-2 text-xs font-semibold text-[#141413] transition hover:bg-[#EFEFEC]"
                >
                  <span>Public Profile</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#6B6B66]" />
                </Link>
              )}
            </div>

            <nav className="space-y-1 rounded-2xl border border-[#E4E4E0] bg-white p-2">
              {visibleTabs.map(({ id, label, Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      if (id !== "write") setAdminEditContext(null);
                      setActiveTab(id);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition cursor-pointer ${
                      active
                        ? "bg-[#141413] text-white"
                        : "text-[#6B6B66] hover:bg-[#F7F7F5] hover:text-[#141413]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{label}</span>
                  </button>
                );
              })}

              <div className="my-1 border-t border-[#EFEFEC]" />
              <button
                type="button"
                onClick={handleSignOut}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#6B6B66] transition hover:bg-[#F7F7F5] hover:text-red-700 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </nav>
          </div>
        </aside>

        {/* Main Workspace Panel */}
        <main className="min-w-0 lg:col-span-9">
          {/* Fallback if Creator Overview is loading or failed */}
          {(activeTab === "overview" ||
            activeTab === "earnings" ||
            activeTab === "profile") &&
            auth.is_creator &&
            !overview && (
              <div className="rounded-2xl border border-[#E4E4E0] bg-white p-8 text-center">
                <p className="text-sm font-semibold text-[#141413]">
                  {overviewLoading
                    ? "Loading Creator Studio..."
                    : "Could not load Creator Studio data."}
                </p>
                {!overviewLoading && token && (
                  <button
                    type="button"
                    onClick={() => loadCreatorOverview(token)}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#141413] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Retry
                  </button>
                )}
              </div>
            )}

          {/* ===================== TAB 1: OVERVIEW ===================== */}
          {activeTab === "overview" && overview && (
            <div className="space-y-5">
              {/* Single-Row Header with Inline Primary CTA */}
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h1 className="text-lg font-bold tracking-tight sm:text-2xl">
                    Creator Studio
                  </h1>
                  <p className="text-xs text-[#6B6B66] truncate">
                    70% net AdSense · Verified reads &amp; visits
                  </p>
                </div>
                <button
                  type="button"
                  onClick={startNewArticle}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#141413] px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#2A2A27] active:scale-[0.98] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>New Guide</span>
                </button>
              </div>

              {/* Unified Hairline-Divided 2x2 / 4-Col KPI Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-px overflow-hidden rounded-2xl border border-[#E4E4E0] bg-[#E4E4E0]">
                <div className="bg-white p-4">
                  <div className="text-[11px] font-medium text-[#6B6B66]">
                    Reads (28d)
                  </div>
                  <div className="mt-1 text-xl font-bold text-[#141413] tabular-nums sm:text-2xl">
                    {overview.analytics.views_last_28_days.toLocaleString(
                      "en-IN"
                    )}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#8C8C85] tabular-nums">
                    {overview.analytics.views_current_month.toLocaleString(
                      "en-IN"
                    )}{" "}
                    this month
                  </div>
                </div>

                <div className="bg-white p-4">
                  <div className="text-[11px] font-medium text-[#6B6B66]">
                    Profile Visits
                  </div>
                  <div className="mt-1 text-xl font-bold text-[#141413] tabular-nums sm:text-2xl">
                    {(overview.analytics.profile_visits ?? 0).toLocaleString(
                      "en-IN"
                    )}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#8C8C85] tabular-nums">
                    {(
                      overview.analytics.profile_visits_28d ?? 0
                    ).toLocaleString("en-IN")}{" "}
                    in 28d
                  </div>
                </div>

                <div className="bg-white p-4">
                  <div className="text-[11px] font-medium text-[#6B6B66]">
                    Published
                  </div>
                  <div className="mt-1 text-xl font-bold text-[#141413] tabular-nums sm:text-2xl">
                    {overview.analytics.published_guides}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#8C8C85] tabular-nums">
                    {overview.analytics.pending_review} in review
                  </div>
                </div>

                <div className="bg-white p-4">
                  <div className="text-[11px] font-medium text-[#6B6B66]">
                    Wallet
                  </div>
                  <div className="mt-1 text-xl font-bold text-emerald-800 tabular-nums sm:text-2xl">
                    ₹{overview.monetization.pending_balance_inr.toFixed(0)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#8C8C85] tabular-nums">
                    Min ₹{overview.monetization.min_payout_threshold_inr}
                  </div>
                </div>
              </div>

              {/* Creator's Guides List */}
              <div className="rounded-2xl border border-[#E4E4E0] bg-white overflow-hidden">
                <div className="flex items-center justify-between border-b border-[#EFEFEC] px-4 py-3.5 sm:px-5">
                  <h2 className="text-sm font-bold">Your Study Guides</h2>
                  <span className="text-xs font-medium text-[#6B6B66] tabular-nums">
                    {overview.articles.length} total
                  </span>
                </div>

                {overview.articles.length === 0 ? (
                  <div className="px-5 py-10 text-center">
                    <p className="text-sm font-semibold text-[#141413]">
                      No guides yet
                    </p>
                    <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-[#6B6B66]">
                      Tap{" "}
                      <button
                        type="button"
                        onClick={startNewArticle}
                        className="font-semibold text-[#141413] underline underline-offset-2 cursor-pointer"
                      >
                        New Guide
                      </button>{" "}
                      above to write your first unit-wise explanation and submit
                      it for editorial review.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#EFEFEC]">
                    {overview.articles.map((art) => (
                      <div
                        key={art.id}
                        className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${getStatusPill(
                                art.status
                              )}`}
                            >
                              {formatStatusLabel(art.status)}
                            </span>
                            <span className="text-[11px] font-medium text-[#6B6B66]">
                              {art.subject_title} · Unit {art.unit_number}
                            </span>
                          </div>
                          <h3 className="mt-1.5 text-sm font-bold text-[#141413] line-clamp-1">
                            {art.title}
                          </h3>
                          {art.review_note && art.status !== "published" && (
                            <p className="mt-1 text-[11px] font-medium text-amber-800">
                              Editor note: {art.review_note}
                            </p>
                          )}
                          <div className="mt-1.5 flex items-center gap-3 text-[11px] text-[#6B6B66] tabular-nums">
                            <span className="inline-flex items-center gap-1">
                              <Eye className="h-3 w-3" />
                              {art.views_count} reads
                            </span>
                            <span>{art.helpful_count} helpful</span>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          {art.status === "published" && (
                            <Link
                              href={`/guide/${art.slug}`}
                              className="inline-flex items-center gap-1 rounded-xl border border-[#E4E4E0] bg-white px-3 py-1.5 text-xs font-semibold text-[#141413] hover:bg-[#F7F7F5]"
                            >
                              Live
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                          )}
                          <button
                            type="button"
                            onClick={() => openArticleForEdit(art.id)}
                            className="inline-flex items-center gap-1 rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3 py-1.5 text-xs font-semibold text-[#141413] hover:bg-[#EFEFEC] cursor-pointer"
                          >
                            Edit
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ===================== TAB 2: WRITE / ADMIN EDIT ===================== */}
          {activeTab === "write" && (
            <div className="space-y-3.5">
              {/* Admin Editorial Mode Banner */}
              {adminEditContext && (
                <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 font-bold text-emerald-950">
                      <ShieldCheck className="h-4 w-4 text-emerald-800 shrink-0" />
                      <span>
                        Admin Edit — {adminEditContext.authorName}
                        {adminEditContext.authorHandle
                          ? ` (@${adminEditContext.authorHandle})`
                          : ""}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-emerald-900/80">
                      Original author credit &amp; 70% AdSense share remain
                      intact.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAdminEditContext(null);
                      setEditingArticleId(null);
                      setActiveTab("admin");
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-emerald-300 bg-white px-3 py-1.5 text-[11px] font-semibold text-emerald-950 hover:bg-emerald-100/60 cursor-pointer shrink-0"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Back to Admin
                  </button>
                </div>
              )}

              {/* Compact Top Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="min-w-0">
                  <h1 className="text-base font-bold tracking-tight sm:text-xl">
                    {adminEditContext
                      ? "Edit Guide (Admin)"
                      : editingArticleId
                      ? "Edit Study Guide"
                      : "New Study Guide"}
                  </h1>
                </div>

                {adminEditContext ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={savingArticle}
                      onClick={() => handleAdminSaveArticle("draft")}
                      className="rounded-xl border border-[#E4E4E0] bg-white px-3 py-2 text-xs font-semibold text-[#141413] hover:bg-[#EFEFEC] disabled:opacity-50 cursor-pointer"
                    >
                      Draft
                    </button>
                    <button
                      type="button"
                      disabled={savingArticle}
                      onClick={() => handleAdminSaveArticle("published")}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-900 disabled:opacity-50 cursor-pointer"
                    >
                      <Globe className="h-3.5 w-3.5" />
                      {savingArticle ? "Saving..." : "Publish Live"}
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={savingArticle}
                      onClick={() => handleSaveArticle(false)}
                      className="rounded-xl border border-[#E4E4E0] bg-white px-3 py-2 text-xs font-semibold text-[#141413] hover:bg-[#EFEFEC] disabled:opacity-50 cursor-pointer"
                    >
                      Save Draft
                    </button>
                    <button
                      type="button"
                      disabled={savingArticle}
                      onClick={() => handleSaveArticle(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#141413] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#2A2A27] disabled:opacity-50 cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5" />
                      {savingArticle ? "Saving..." : "Submit"}
                    </button>
                  </div>
                )}
              </div>

              {/* Clean Title + Collapsible Guide Details Card (Keeps Editor Front-and-Center on Phone) */}
              <div className="rounded-2xl border border-[#E4E4E0] bg-white overflow-hidden">
                <div className="p-3.5 sm:p-4">
                  <label htmlFor="guide-title-input" className="sr-only">
                    Guide Title
                  </label>
                  <input
                    id="guide-title-input"
                    type="text"
                    value={articleTitle}
                    onChange={(e) => setArticleTitle(e.target.value)}
                    placeholder="Guide title — e.g. Syntax Directed Translation & S-Attributed Grammars"
                    className="w-full bg-transparent text-base font-bold text-[#141413] placeholder:font-medium placeholder:text-[#9A9A93] outline-none sm:text-lg"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setDetailsOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between gap-2 border-t border-[#EFEFEC] bg-[#FAFAF8] px-3.5 py-2.5 text-left transition hover:bg-[#F3F3EE] sm:px-4 cursor-pointer"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-[#6B6B66]" />
                    <span className="text-xs font-semibold text-[#141413] shrink-0">
                      Guide Details
                    </span>
                    <span className="truncate text-[11px] text-[#6B6B66]">
                      {detailsConfigured ? (
                        `${articleSubjectTitle.trim()} · Unit ${articleUnit} · ${articleDifficulty} · ${articleReadMins}m`
                      ) : (
                        <span className="font-medium text-amber-800">
                          Set subject, unit &amp; summary ({activeDeptLabel})
                        </span>
                      )}
                    </span>
                  </div>
                  {detailsOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-[#6B6B66]" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-[#6B6B66]" />
                  )}
                </button>

                {detailsOpen && (
                  <div className="grid grid-cols-1 gap-3 border-t border-[#EFEFEC] bg-white p-3.5 sm:grid-cols-2 sm:p-4 lg:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-[#52524E]">
                        Department Track
                      </label>
                      <select
                        value={articleDept}
                        onChange={(e) => setArticleDept(e.target.value)}
                        className="w-full rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3 py-2 text-base sm:text-xs font-semibold text-[#141413] outline-none focus:border-[#141413] focus:bg-white"
                      >
                        {DEPARTMENTS.map((d) => (
                          <option key={d.slug} value={d.slug}>
                            {d.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-[#52524E]">
                        Subject Name *
                      </label>
                      <input
                        type="text"
                        value={articleSubjectTitle}
                        onChange={(e) => setArticleSubjectTitle(e.target.value)}
                        placeholder="e.g. Compiler Design"
                        className="w-full rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3 py-2 text-base sm:text-xs font-medium text-[#141413] outline-none focus:border-[#141413] focus:bg-white"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-[#52524E]">
                          Unit
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={12}
                          value={articleUnit}
                          onChange={(e) =>
                            setArticleUnit(Number(e.target.value))
                          }
                          className="w-full rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-2.5 py-2 text-base sm:text-xs font-semibold text-[#141413] outline-none focus:border-[#141413] focus:bg-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-[#52524E]">
                          Level
                        </label>
                        <select
                          value={articleDifficulty}
                          onChange={(e) =>
                            setArticleDifficulty(e.target.value)
                          }
                          className="w-full rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-2 py-2 text-base sm:text-xs font-semibold text-[#141413] outline-none focus:border-[#141413] focus:bg-white"
                        >
                          {DIFFICULTIES.map((lvl) => (
                            <option key={lvl} value={lvl}>
                              {lvl}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-[#52524E]">
                          Mins
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={60}
                          value={articleReadMins}
                          onChange={(e) =>
                            setArticleReadMins(Number(e.target.value))
                          }
                          className="w-full rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-2.5 py-2 text-base sm:text-xs font-semibold text-[#141413] outline-none focus:border-[#141413] focus:bg-white"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-2 lg:col-span-3">
                      <label className="mb-1 block text-[11px] font-semibold text-[#52524E]">
                        Short Summary (1–2 lines for search &amp; SEO)
                      </label>
                      <input
                        type="text"
                        maxLength={320}
                        value={articleSummary}
                        onChange={(e) => setArticleSummary(e.target.value)}
                        placeholder="Concise summary of what students will learn in this guide..."
                        className="w-full rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3 py-2 text-base sm:text-xs text-[#141413] outline-none focus:border-[#141413] focus:bg-white"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Tiptap Writing Surface */}
              <TiptapEditor
                editorKey={String(editorVersion)}
                initialContent={articleContent}
                onChange={setArticleContent}
              />
            </div>
          )}

          {/* ===================== TAB 3: EARNINGS & UPI ===================== */}
          {activeTab === "earnings" && overview && (
            <div className="space-y-5">
              <div>
                <h1 className="text-lg font-bold tracking-tight sm:text-2xl">
                  Earnings &amp; UPI Payouts
                </h1>
                <p className="text-xs text-[#6B6B66]">
                  70% of finalized monthly AdSense net revenue · Paid 21st–26th
                  via UPI (Min ₹500)
                </p>
              </div>

              {/* Unified Hairline-Divided Earnings Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-px overflow-hidden rounded-2xl border border-[#E4E4E0] bg-[#E4E4E0]">
                <div className="bg-white p-4">
                  <div className="text-[11px] font-medium text-[#6B6B66]">
                    Pending / Carry Forward
                  </div>
                  <div className="mt-1 text-2xl font-bold text-emerald-800 tabular-nums">
                    ₹{overview.monetization.pending_balance_inr.toFixed(2)}
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EFEFEC]">
                    <div
                      className="h-full rounded-full bg-emerald-700"
                      style={{
                        width: `${Math.min(
                          100,
                          (overview.monetization.pending_balance_inr /
                            overview.monetization.min_payout_threshold_inr) *
                            100
                        )}%`,
                      }}
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-[#8C8C85]">
                    ₹{overview.monetization.min_payout_threshold_inr} payout
                    threshold
                  </p>
                </div>

                <div className="bg-white p-4">
                  <div className="text-[11px] font-medium text-[#6B6B66]">
                    Total Paid Till Date
                  </div>
                  <div className="mt-1 text-2xl font-bold tabular-nums">
                    ₹{overview.monetization.total_paid_inr.toFixed(2)}
                  </div>
                  <p className="mt-1.5 text-[11px] text-[#8C8C85]">
                    Direct UPI / IMPS with UTR receipt
                  </p>
                </div>

                <div className="bg-white p-4">
                  <div className="text-[11px] font-medium text-[#6B6B66]">
                    Encrypted UPI Status
                  </div>
                  <div className="mt-1.5 text-sm font-bold text-[#141413]">
                    {overview.monetization.payout_profile.configured
                      ? overview.monetization.payout_profile.upi_masked
                      : "Not configured"}
                  </div>
                  {overview.monetization.payout_profile.in_48h_security_hold ? (
                    <span className="mt-2 inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                      <Clock className="h-3 w-3" />
                      48-hr security hold active
                    </span>
                  ) : (
                    <p className="mt-1.5 text-[11px] text-emerald-800">
                      AES-256 encrypted at rest
                    </p>
                  )}
                </div>
              </div>

              {/* Encrypted UPI Setup Form */}
              <form
                onSubmit={handleSavePayout}
                className="rounded-2xl border border-[#E4E4E0] bg-white p-4 sm:p-6 space-y-4"
              >
                <div className="flex items-start justify-between gap-3 border-b border-[#EFEFEC] pb-3.5">
                  <div>
                    <h2 className="text-sm font-bold">
                      Update UPI Payout Details
                    </h2>
                    <p className="mt-0.5 text-[11px] text-[#6B6B66]">
                      Fernet AES-256 encrypted. Updating UPI triggers a 48-hour
                      security hold.
                    </p>
                  </div>
                  <Lock className="h-4 w-4 shrink-0 text-[#8C8C85]" />
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#52524E]">
                      Account Holder Name
                    </label>
                    <input
                      required
                      type="text"
                      value={upiHolder}
                      onChange={(e) => setUpiHolder(e.target.value)}
                      placeholder="As per bank account"
                      className="w-full rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3 py-2.5 text-base sm:text-xs font-medium outline-none focus:border-[#141413] focus:bg-white transition"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#52524E]">
                      UPI ID
                    </label>
                    <input
                      required
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="name@okaxis / 98xxxx@ybl"
                      className="w-full rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3 py-2.5 text-base sm:text-xs font-medium outline-none focus:border-[#141413] focus:bg-white transition"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#52524E]">
                      PAN (Optional — for TDS)
                    </label>
                    <input
                      type="text"
                      maxLength={10}
                      value={panNumber}
                      onChange={(e) =>
                        setPanNumber(e.target.value.toUpperCase())
                      }
                      placeholder="ABCDE1234F"
                      className="w-full rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3 py-2.5 text-base sm:text-xs font-medium uppercase outline-none focus:border-[#141413] focus:bg-white transition"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingPayout}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl bg-[#141413] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2A2A27] disabled:opacity-50 cursor-pointer active:scale-[0.98]"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {savingPayout
                    ? "Encrypting & Saving..."
                    : "Save Encrypted UPI"}
                </button>
              </form>

              {/* Payout Ledger History */}
              <div className="rounded-2xl border border-[#E4E4E0] bg-white overflow-hidden">
                <div className="border-b border-[#EFEFEC] px-4 py-3.5 sm:px-5">
                  <h2 className="text-sm font-bold">Monthly Payout Ledger</h2>
                </div>
                {overview.monetization.payout_history.length === 0 ? (
                  <p className="p-6 text-center text-xs text-[#6B6B66]">
                    Monthly settlements will appear here once finalized after
                    month-end AdSense closing.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-[#EFEFEC] text-left text-xs">
                      <thead className="bg-[#FAFAF8] text-[11px] font-semibold text-[#52524E]">
                        <tr>
                          <th className="px-4 py-2.5">Month</th>
                          <th className="px-4 py-2.5">Verified Reads</th>
                          <th className="px-4 py-2.5">Your 70% Share</th>
                          <th className="px-4 py-2.5">Status</th>
                          <th className="px-4 py-2.5">UTR Reference</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFEFEC] tabular-nums">
                        {overview.monetization.payout_history.map((row) => (
                          <tr key={row.id}>
                            <td className="px-4 py-3 font-semibold">
                              {row.month_key}
                            </td>
                            <td className="px-4 py-3">
                              {row.verified_views.toLocaleString("en-IN")}
                            </td>
                            <td className="px-4 py-3 font-bold text-emerald-800">
                              ₹{row.creator_share_70_inr.toFixed(2)}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${getStatusPill(
                                  row.status
                                )}`}
                              >
                                {formatStatusLabel(row.status)}
                              </span>
                            </td>
                            <td className="px-4 py-3 font-mono text-[11px] text-[#52524E]">
                              {row.utr_reference || "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ===================== TAB 4: PUBLIC PROFILE (GROUPED) ===================== */}
          {activeTab === "profile" && overview && (
            <form
              onSubmit={handleSaveProfile}
              className="rounded-2xl border border-[#E4E4E0] bg-white overflow-hidden"
            >
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEFEC] px-4 py-4 sm:px-6">
                <div className="min-w-0">
                  <h1 className="text-base font-bold tracking-tight sm:text-lg">
                    Public Educator Profile
                  </h1>
                  <p className="truncate font-mono text-[11px] text-[#6B6B66]">
                    /topics/creator/{profHandle || "..."}
                  </p>
                </div>
                {overview.creator.handle && (
                  <Link
                    href={`/creator/${overview.creator.handle}`}
                    className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3 py-1.5 text-xs font-semibold text-[#141413] hover:bg-[#EFEFEC]"
                  >
                    <span>Open Page</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#6B6B66]" />
                  </Link>
                )}
              </div>

              <div className="divide-y divide-[#EFEFEC]">
                {/* Section 1: Identity */}
                <div className="p-4 sm:p-6 space-y-4">
                  <h2 className="text-[11px] font-bold uppercase tracking-wider text-[#6B6B66]">
                    Identity
                  </h2>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#52524E]">
                        Display Name
                      </label>
                      <input
                        required
                        type="text"
                        value={profName}
                        onChange={(e) => setProfName(e.target.value)}
                        className="w-full rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3.5 py-2.5 text-base sm:text-sm font-medium outline-none focus:border-[#141413] focus:bg-white transition"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#52524E]">
                        Public Handle
                      </label>
                      <div className="flex items-center rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3.5 focus-within:border-[#141413] focus-within:bg-white transition">
                        <span className="text-xs font-semibold text-[#7A7A74]">
                          @
                        </span>
                        <input
                          required
                          type="text"
                          value={profHandle}
                          onChange={(e) =>
                            setProfHandle(
                              e.target.value
                                .toLowerCase()
                                .replace(/[^a-z0-9_]/g, "")
                            )
                          }
                          className="w-full bg-transparent py-2.5 pl-1 font-mono text-base sm:text-sm font-medium outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#52524E]">
                        College / Institution
                      </label>
                      <input
                        type="text"
                        value={profCollege}
                        onChange={(e) => setProfCollege(e.target.value)}
                        placeholder="e.g. UIT-RGPV, Bhopal"
                        className="w-full rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3.5 py-2.5 text-base sm:text-sm outline-none focus:border-[#141413] focus:bg-white transition"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#52524E]">
                        Subjects / Expertise
                      </label>
                      <input
                        type="text"
                        value={profExpertise}
                        onChange={(e) => setProfExpertise(e.target.value)}
                        placeholder="e.g. Compiler Design, DBMS, Cloud"
                        className="w-full rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3.5 py-2.5 text-base sm:text-sm outline-none focus:border-[#141413] focus:bg-white transition"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <div className="mb-1.5 flex items-center justify-between">
                        <label className="block text-xs font-semibold text-[#52524E]">
                          Bio
                        </label>
                        <span className="text-[10px] text-[#8C8C85] tabular-nums">
                          {profBio.length}/400
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        maxLength={400}
                        value={profBio}
                        onChange={(e) => setProfBio(e.target.value)}
                        placeholder="Write a short intro about what you teach..."
                        className="w-full rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3.5 py-2.5 text-base sm:text-sm outline-none focus:border-[#141413] focus:bg-white resize-none transition"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 2: Appearance */}
                <div className="p-4 sm:p-6 space-y-4">
                  <h2 className="text-[11px] font-bold uppercase tracking-wider text-[#6B6B66]">
                    Appearance
                  </h2>
                  <div>
                    <label className="mb-2 block text-xs font-semibold text-[#52524E]">
                      Profile Banner Tone
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {BANNER_OPTIONS.map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setProfBanner(b.id)}
                          className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                            profBanner === b.id
                              ? "border-[#141413] bg-[#F7F7F5] text-[#141413]"
                              : "border-[#E4E4E0] bg-white text-[#52524E] hover:border-[#BDBDB5]"
                          }`}
                        >
                          <span
                            className={`h-3 w-3 rounded-full ${b.swatch}`}
                          />
                          {b.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#52524E]">
                      Avatar Image URL (Optional)
                    </label>
                    <input
                      type="url"
                      value={profAvatar}
                      onChange={(e) => setProfAvatar(e.target.value)}
                      placeholder="https://..."
                      className="w-full rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3.5 py-2.5 text-base sm:text-sm outline-none focus:border-[#141413] focus:bg-white transition"
                    />
                  </div>
                </div>

                {/* Section 3: Social Links */}
                <div className="p-4 sm:p-6 space-y-4">
                  <h2 className="text-[11px] font-bold uppercase tracking-wider text-[#6B6B66]">
                    Social Links
                  </h2>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#52524E]">
                        GitHub
                      </label>
                      <input
                        type="url"
                        value={profGithub}
                        onChange={(e) => setProfGithub(e.target.value)}
                        placeholder="https://github.com/..."
                        className="w-full rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3.5 py-2.5 text-base sm:text-sm outline-none focus:border-[#141413] focus:bg-white transition"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#52524E]">
                        LinkedIn
                      </label>
                      <input
                        type="url"
                        value={profLinkedin}
                        onChange={(e) => setProfLinkedin(e.target.value)}
                        placeholder="https://linkedin.com/in/..."
                        className="w-full rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3.5 py-2.5 text-base sm:text-sm outline-none focus:border-[#141413] focus:bg-white transition"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-xs font-semibold text-[#52524E]">
                        YouTube Channel
                      </label>
                      <input
                        type="url"
                        value={profYoutube}
                        onChange={(e) => setProfYoutube(e.target.value)}
                        placeholder="https://youtube.com/@..."
                        className="w-full rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3.5 py-2.5 text-base sm:text-sm outline-none focus:border-[#141413] focus:bg-white transition"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Sticky/Clean Footer Action */}
              <div className="border-t border-[#EFEFEC] bg-[#FAFAF8] px-4 py-4 sm:px-6">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="w-full sm:w-auto rounded-xl bg-[#141413] px-6 py-3 sm:py-2.5 text-sm font-semibold text-white hover:bg-[#2A2A27] disabled:opacity-50 cursor-pointer active:scale-[0.98]"
                >
                  {savingProfile ? "Saving..." : "Save Public Profile"}
                </button>
              </div>
            </form>
          )}

          {/* ===================== TAB 5: ADMIN DESK ===================== */}
          {activeTab === "admin" && auth.is_admin && (
            <div className="space-y-6">
              <div>
                <h1 className="text-lg font-bold tracking-tight sm:text-2xl">
                  Admin Editorial &amp; Payout Desk
                </h1>
                <p className="text-xs text-[#6B6B66]">
                  Full control over creators, guide editing, publishing, 70%
                  AdSense pool, and UPI payouts
                </p>
              </div>

              {/* 1. Editorial Review Queue */}
              <div className="rounded-2xl border border-[#E4E4E0] bg-white overflow-hidden">
                <div className="border-b border-[#EFEFEC] px-4 py-3.5 sm:px-5">
                  <h2 className="text-sm font-bold">
                    Editorial Review Queue ({reviewQueue.length})
                  </h2>
                </div>
                {reviewQueue.length === 0 ? (
                  <p className="p-6 text-center text-xs text-[#6B6B66]">
                    No pending articles waiting for approval.
                  </p>
                ) : (
                  <div className="divide-y divide-[#EFEFEC]">
                    {reviewQueue.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                      >
                        <div className="min-w-0">
                          <div className="text-[11px] font-semibold text-[#6B6B66]">
                            {item.subject_title} · Unit {item.unit_number} · by{" "}
                            <span className="text-[#141413]">
                              {item.author?.display_name || "Creator"}
                            </span>
                            {item.author?.handle && (
                              <span className="font-mono text-[#7A7A74]">
                                {" "}
                                (@{item.author.handle})
                              </span>
                            )}
                          </div>
                          <h3 className="mt-1 text-sm font-bold">
                            {item.title}
                          </h3>
                        </div>
                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={busyArticleId === item.id}
                            onClick={() => openArticleForAdminEdit(item.id)}
                            className="inline-flex items-center gap-1 rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3 py-2 text-xs font-semibold text-[#141413] hover:bg-[#EFEFEC] cursor-pointer"
                          >
                            <FileEdit className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPreviewArticle(item);
                              setReviewNote("");
                            }}
                            className="rounded-xl bg-[#141413] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#2A2A27] cursor-pointer"
                          >
                            Inspect &amp; Decide
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 2. All Platform Guides Manager */}
              <div className="rounded-2xl border border-[#E4E4E0] bg-white overflow-hidden">
                <div className="border-b border-[#EFEFEC] px-4 py-3.5 sm:px-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-bold">
                      All Platform Guides ({allAdminArticles.length})
                    </h2>
                    <div className="relative w-full sm:w-64">
                      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7A7A74]" />
                      <input
                        type="text"
                        value={adminArticleQuery}
                        onChange={(e) => setAdminArticleQuery(e.target.value)}
                        placeholder="Search title, subject, author..."
                        className="w-full rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] py-1.5 pl-8 pr-3 text-base sm:text-xs outline-none focus:border-[#141413] focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="flex flex-nowrap overflow-x-auto gap-1.5 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {ADMIN_STATUS_FILTERS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setAdminArticleFilter(f.id)}
                        className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                          adminArticleFilter === f.id
                            ? "bg-[#141413] text-white"
                            : "bg-[#F7F7F5] text-[#52524E] hover:bg-[#ECECE6]"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredAdminArticles.length === 0 ? (
                  <p className="p-6 text-center text-xs text-[#6B6B66]">
                    No guides match this filter.
                  </p>
                ) : (
                  <div className="divide-y divide-[#EFEFEC]">
                    {filteredAdminArticles.map((art) => {
                      const isBusy = busyArticleId === art.id;
                      const confirmingDelete = confirmDeleteId === art.id;
                      return (
                        <div
                          key={art.id}
                          className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${getStatusPill(
                                  art.status
                                )}`}
                              >
                                {formatStatusLabel(art.status)}
                              </span>
                              <span className="text-[11px] font-medium text-[#6B6B66]">
                                {art.subject_title} · Unit {art.unit_number}
                              </span>
                            </div>
                            <h3 className="mt-1 text-sm font-bold text-[#141413] line-clamp-1">
                              {art.title}
                            </h3>
                            <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-[#6B6B66] tabular-nums">
                              <span>
                                by{" "}
                                <strong className="font-semibold text-[#141413]">
                                  {art.author?.display_name || "Creator"}
                                </strong>
                                {art.author?.handle
                                  ? ` (@${art.author.handle})`
                                  : ""}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Eye className="h-3 w-3" />
                                {art.views_count} reads
                              </span>
                              <span>{art.helpful_count} helpful</span>
                            </div>
                          </div>

                          <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                            {art.status === "published" && (
                              <Link
                                href={`/guide/${art.slug}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E0] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#141413] hover:bg-[#F7F7F5]"
                              >
                                Live
                                <ArrowUpRight className="h-3 w-3" />
                              </Link>
                            )}

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => openArticleForAdminEdit(art.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E0] bg-[#FAFAF8] px-2.5 py-1.5 text-[11px] font-semibold text-[#141413] hover:bg-[#EFEFEC] disabled:opacity-50 cursor-pointer"
                            >
                              <FileEdit className="h-3 w-3" />
                              Edit
                            </button>

                            {art.status === "published" ? (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleAdminChangeArticleStatus(
                                    art.id,
                                    "draft"
                                  )
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-50 cursor-pointer"
                              >
                                <EyeOff className="h-3 w-3" />
                                Unpublish
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleAdminChangeArticleStatus(
                                    art.id,
                                    "published"
                                  )
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-900 hover:bg-emerald-100 disabled:opacity-50 cursor-pointer"
                              >
                                <Globe className="h-3 w-3" />
                                Publish
                              </button>
                            )}

                            {confirmingDelete ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    handleAdminDeleteArticle(art.id)
                                  }
                                  className="rounded-lg bg-red-700 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-red-800 cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="rounded-lg border border-[#E4E4E0] bg-white px-2 py-1.5 text-[11px] font-semibold text-[#52524E] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setConfirmDeleteId(art.id)}
                                aria-label="Delete guide"
                                className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2 py-1.5 text-[11px] font-semibold text-red-800 hover:bg-red-100 disabled:opacity-50 cursor-pointer"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 3. Invite & Manage Creators */}
              <div className="rounded-2xl border border-[#E4E4E0] bg-white overflow-hidden">
                <form
                  onSubmit={handleInviteCreator}
                  className="p-4 sm:p-5 space-y-3.5"
                >
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-[#141413]" />
                    <h2 className="text-sm font-bold">
                      Educators &amp; Whitelist ({adminCreators.length}{" "}
                      enrolled)
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <input
                      required
                      type="email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="creator@gmail.com"
                      className="rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3 py-2 text-base sm:text-xs outline-none focus:border-[#141413] focus:bg-white"
                    />
                    <input
                      required
                      type="text"
                      value={inviteName}
                      onChange={(e) => setInviteName(e.target.value)}
                      placeholder="Full Display Name"
                      className="rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3 py-2 text-base sm:text-xs outline-none focus:border-[#141413] focus:bg-white"
                    />
                    <input
                      type="text"
                      value={inviteHandle}
                      onChange={(e) => setInviteHandle(e.target.value)}
                      placeholder="handle (optional)"
                      className="rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3 py-2 text-base sm:text-xs font-mono outline-none focus:border-[#141413] focus:bg-white"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={inviting}
                    className="w-full sm:w-auto rounded-xl bg-[#141413] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#2A2A27] disabled:opacity-50 cursor-pointer"
                  >
                    {inviting ? "Enrolling..." : "Whitelist Creator"}
                  </button>
                </form>

                {adminCreators.length > 0 && (
                  <div className="border-t border-[#EFEFEC] divide-y divide-[#EFEFEC]">
                    {adminCreators.map((c) => {
                      const busy = busyCreatorId === c.id;
                      return (
                        <div
                          key={c.id}
                          className="flex flex-col gap-2.5 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-xs font-bold text-[#141413]">
                                {c.display_name}
                              </span>
                              <Link
                                href={`/creator/${c.handle}`}
                                className="font-mono text-[11px] font-semibold text-[#52524E] hover:underline"
                              >
                                @{c.handle}
                              </Link>
                              {c.is_verified && (
                                <BadgeCheck className="h-3.5 w-3.5 text-emerald-700" />
                              )}
                              <span
                                className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${getStatusPill(
                                  c.status
                                )}`}
                              >
                                {formatStatusLabel(c.status)}
                              </span>
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-3 text-[11px] text-[#6B6B66] tabular-nums">
                              <span>{c.email}</span>
                              <span>
                                {(c.profile_visits ?? 0).toLocaleString(
                                  "en-IN"
                                )}{" "}
                                profile visits
                              </span>
                              <span>
                                UPI:{" "}
                                {c.upi_configured ? c.upi_masked : "Not set"}
                              </span>
                            </div>
                          </div>

                          <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                handleAdminManageCreator(c.id, {
                                  is_verified: !c.is_verified,
                                })
                              }
                              className="rounded-lg border border-[#E4E4E0] bg-[#FAFAF8] px-2.5 py-1.5 text-[11px] font-semibold text-[#141413] hover:bg-[#EFEFEC] disabled:opacity-50 cursor-pointer"
                            >
                              {c.is_verified ? "Remove Badge" : "Verify"}
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                handleAdminManageCreator(c.id, {
                                  status:
                                    c.status === "suspended"
                                      ? "active"
                                      : "suspended",
                                })
                              }
                              className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold disabled:opacity-50 cursor-pointer ${
                                c.status === "suspended"
                                  ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                                  : "border-red-200 bg-red-50 text-red-800"
                              }`}
                            >
                              {c.status === "suspended"
                                ? "Reactivate"
                                : "Suspend"}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 4. Month-End 70% AdSense Pool Calculator */}
              <form
                onSubmit={handleCalculatePool}
                className="rounded-2xl border border-[#E4E4E0] bg-white p-4 sm:p-5 space-y-3.5"
              >
                <div className="flex items-center gap-2">
                  <IndianRupee className="h-4 w-4 text-emerald-800" />
                  <h2 className="text-sm font-bold">
                    Month-End 70% AdSense Pool Calculator
                  </h2>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    required
                    type="month"
                    value={poolMonth}
                    onChange={(e) => setPoolMonth(e.target.value)}
                    className="rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3 py-2 text-base sm:text-xs font-semibold outline-none focus:border-[#141413]"
                  />
                  <input
                    required
                    type="number"
                    min={0}
                    step="0.01"
                    value={poolRevenue}
                    onChange={(e) => setPoolRevenue(e.target.value)}
                    placeholder="Final AdSense Net Revenue (₹)"
                    className="rounded-xl border border-[#E4E4E0] bg-[#FAFAF8] px-3 py-2 text-base sm:text-xs font-semibold outline-none focus:border-[#141413] sm:col-span-2"
                  />
                </div>
                <button
                  type="submit"
                  disabled={calculatingPool}
                  className="w-full sm:w-auto rounded-xl bg-emerald-800 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-900 disabled:opacity-50 cursor-pointer"
                >
                  {calculatingPool
                    ? "Calculating..."
                    : "Compute 70% Creator Shares"}
                </button>
              </form>

              {/* 5. Pending UPI Payouts & UTR Settlement */}
              <div className="rounded-2xl border border-[#E4E4E0] bg-white overflow-hidden">
                <div className="border-b border-[#EFEFEC] px-4 py-3.5 sm:px-5">
                  <h2 className="text-sm font-bold">
                    Pending UPI Settlements ({pendingPayouts.length})
                  </h2>
                </div>
                {pendingPayouts.length === 0 ? (
                  <p className="p-6 text-center text-xs text-[#6B6B66]">
                    No pending payouts right now.
                  </p>
                ) : (
                  <div className="divide-y divide-[#EFEFEC]">
                    {pendingPayouts.map((p) => (
                      <div key={p.ledger_id} className="p-4 sm:px-5 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="text-sm font-bold">
                              {p.creator_name}
                            </span>{" "}
                            <span className="text-xs text-[#6B6B66]">
                              (@{p.creator_handle} · {p.month_key})
                            </span>
                            <div className="mt-0.5 text-[11px] text-[#52524E]">
                              {p.verified_views} verified reads · Account:{" "}
                              {p.account_holder_name || "—"}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-base font-bold text-emerald-800 tabular-nums">
                              ₹{p.creator_share_70_inr.toFixed(2)}
                            </div>
                            <span
                              className={`inline-block rounded border px-2 py-0.5 text-[10px] font-semibold ${getStatusPill(
                                p.status
                              )}`}
                            >
                              {formatStatusLabel(p.status)}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {p.upi_id ? (
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyUpi(p.ledger_id, p.upi_id!)
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E0] bg-[#FAFAF8] px-2.5 py-1.5 font-mono text-xs font-semibold cursor-pointer"
                            >
                              <span>{p.upi_id}</span>
                              {copiedUpiId === p.ledger_id ? (
                                <Check className="h-3.5 w-3.5 text-emerald-700" />
                              ) : (
                                <Copy className="h-3.5 w-3.5 text-[#6B6B66]" />
                              )}
                            </button>
                          ) : (
                            <span className="text-xs font-medium text-amber-800">
                              {p.in_48h_hold
                                ? "Blocked by 48h UPI hold"
                                : "UPI not configured"}
                            </span>
                          )}

                          {!p.in_48h_hold && p.upi_id && (
                            <div className="flex flex-1 min-w-[200px] items-center gap-2">
                              <input
                                type="text"
                                value={utrMap[p.ledger_id] || ""}
                                onChange={(e) =>
                                  setUtrMap((prev) => ({
                                    ...prev,
                                    [p.ledger_id]: e.target.value,
                                  }))
                                }
                                placeholder="Enter UPI UTR number"
                                className="flex-1 rounded-lg border border-[#E4E4E0] bg-white px-2.5 py-1.5 text-xs font-mono outline-none focus:border-[#141413]"
                              />
                              <button
                                type="button"
                                onClick={() => handleMarkPaid(p.ledger_id)}
                                className="rounded-lg bg-[#141413] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#2A2A27] cursor-pointer shrink-0"
                              >
                                Mark Paid
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Mobile Bottom Studio Navigation Bar */}
      <nav
        aria-label="Creator Studio Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[#E4E4E0] bg-white/95 backdrop-blur-md px-2 pt-1.5 pb-[calc(0.45rem+env(safe-area-inset-bottom))]"
      >
        <div
          className="mx-auto grid max-w-md gap-1"
          style={{
            gridTemplateColumns: `repeat(${visibleTabs.length}, minmax(0, 1fr))`,
          }}
        >
          {visibleTabs.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  if (id !== "write") setAdminEditContext(null);
                  setActiveTab(id);
                }}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold transition cursor-pointer ${
                  active
                    ? "bg-[#141413] text-white"
                    : "text-[#6B6B66] hover:text-[#141413]"
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Admin Article Preview & Approval Modal */}
      {previewArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6"
          onClick={() => !reviewSubmitting && setPreviewArticle(null)}
        >
          <div
            className="flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#E4E4E0] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 border-b border-[#EFEFEC] px-5 py-3.5">
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-[#6B6B66]">
                  {previewArticle.subject_title} · Unit{" "}
                  {previewArticle.unit_number} · {previewArticle.difficulty}
                </div>
                <h3 className="truncate text-base font-bold">
                  {previewArticle.title}
                </h3>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => openArticleForAdminEdit(previewArticle.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E0] bg-[#FAFAF8] px-2.5 py-1 text-xs font-semibold text-[#141413] hover:bg-[#EFEFEC] cursor-pointer"
                >
                  <FileEdit className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewArticle(null)}
                  className="rounded-lg border border-[#E4E4E0] px-2.5 py-1 text-xs font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5">
              <TiptapRenderer content={previewArticle.content_json} />
            </div>

            <div className="border-t border-[#EFEFEC] bg-[#FAFAF8] p-4 space-y-3">
              <input
                type="text"
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder="Optional note for creator (required if requesting changes or rejecting)"
                className="w-full rounded-xl border border-[#E4E4E0] bg-white px-3 py-2 text-base sm:text-xs outline-none focus:border-[#141413]"
              />
              <div className="flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  disabled={reviewSubmitting}
                  onClick={() =>
                    handleReviewDecision(previewArticle.id, "reject")
                  }
                  className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-800 hover:bg-red-100 cursor-pointer"
                >
                  Reject
                </button>
                <button
                  type="button"
                  disabled={reviewSubmitting}
                  onClick={() =>
                    handleReviewDecision(previewArticle.id, "changes_requested")
                  }
                  className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
                >
                  Request Changes
                </button>
                <button
                  type="button"
                  disabled={reviewSubmitting}
                  onClick={() =>
                    handleReviewDecision(previewArticle.id, "approve")
                  }
                  className="rounded-xl bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900 cursor-pointer"
                >
                  Approve &amp; Publish Live
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}