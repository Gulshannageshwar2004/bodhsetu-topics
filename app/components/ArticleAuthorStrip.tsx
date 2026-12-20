"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BadgeCheck, Check, Eye, Share2, ThumbsUp } from "lucide-react";

const API_BASE = "https://api.bodhsetu.in";

export interface PublicAuthor {
  handle: string;
  display_name: string;
  avatar_url?: string | null;
  college?: string;
  is_verified?: boolean;
}

interface Props {
  slug: string;
  title: string;
  author: PublicAuthor;
  initialViews: number;
  initialHelpful: number;
}

export default function ArticleAuthorStrip({
  slug,
  title,
  author,
  initialViews,
  initialHelpful,
}: Props) {
  const [viewsCount, setViewsCount] = useState(initialViews);
  const [helpfulCount, setHelpfulCount] = useState(initialHelpful);
  const [hasVoted, setHasVoted] = useState(false);
  const [isVoting, setIsVoting] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const viewSentRef = useRef(false);
  const activeSecondsRef = useRef(0);
  const maxScrollRef = useRef(0);

  // Anti-fraud verified read tracker: requires >= 15s active tab + >= 25% scroll
  useEffect(() => {
    if (!slug) return;
    viewSentRef.current = false;
    activeSecondsRef.current = 0;
    maxScrollRef.current = 0;

    const updateScroll = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable <= 60) {
        maxScrollRef.current = 100;
        return;
      }
      const pct = Math.min(
        100,
        Math.max(0, Math.round((window.scrollY / scrollable) * 100))
      );
      if (pct > maxScrollRef.current) {
        maxScrollRef.current = pct;
      }
    };

    const sendVerifiedView = async () => {
      if (viewSentRef.current) return;
      viewSentRef.current = true;

      let token = "";
      try {
        token = localStorage.getItem("bodhsetu_auth_token") || "";
      } catch {
        token = "";
      }

      try {
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        };
        if (token) headers.Authorization = `Bearer ${token}`;

        const res = await fetch(
          `${API_BASE}/api/topics/articles/${encodeURIComponent(slug)}/view`,
          {
            method: "POST",
            headers,
            body: JSON.stringify({
              read_seconds: activeSecondsRef.current,
              scroll_depth: maxScrollRef.current,
            }),
          }
        );
        const data = await res.json().catch(() => null);
        if (data && typeof data.views_count === "number") {
          setViewsCount(data.views_count);
        }
      } catch {
        // Silent fail so reading experience is never interrupted
      }
    };

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });

    const interval = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      activeSecondsRef.current += 1;
      updateScroll();

      if (activeSecondsRef.current >= 15 && maxScrollRef.current >= 25) {
        clearInterval(interval);
        sendVerifiedView();
      }
    }, 1000);

    return () => {
      clearInterval(interval);
      window.removeEventListener("scroll", updateScroll);
    };
  }, [slug]);

  const handleToggleHelpful = async () => {
    if (isVoting) return;
    setIsVoting(true);

    let token = "";
    try {
      token = localStorage.getItem("bodhsetu_auth_token") || "";
    } catch {
      token = "";
    }

    try {
      const headers: Record<string, string> = {};
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch(
        `${API_BASE}/api/topics/articles/${encodeURIComponent(slug)}/helpful`,
        {
          method: "POST",
          headers,
        }
      );
      const data = await res.json().catch(() => null);
      if (res.ok && data) {
        setHasVoted(Boolean(data.voted));
        if (typeof data.helpful_count === "number") {
          setHelpfulCount(data.helpful_count);
        }
      }
    } catch {
      // Ignore network hiccup
    } finally {
      setIsVoting(false);
    }
  };

  const handleShare = async () => {
    const shareUrl = typeof window !== "undefined" ? window.location.href : "";
    if (!shareUrl) return;

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `${title} — BodhSetu Topics`,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or share unavailable -> fallback to copy
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 1800);
    } catch {
      // Ignore clipboard error
    }
  };

  const initial = (author.display_name || "B").trim().charAt(0).toUpperCase();

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-y border-slate-100 py-3">
      {/* Creator Identity */}
      <Link
        href={`/creator/${author.handle}`}
        className="group flex min-w-0 items-center gap-2.5"
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-900 text-xs font-extrabold text-white sm:h-10 sm:w-10">
          {author.avatar_url ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={author.avatar_url}
              alt={author.display_name}
              className="h-full w-full object-cover"
            />
          ) : (
            initial
          )}
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-1">
            <span className="truncate text-xs font-bold text-slate-950 transition-colors group-hover:text-blue-600 sm:text-sm">
              {author.display_name}
            </span>
            {author.is_verified && (
              <BadgeCheck
                className="h-3.5 w-3.5 shrink-0 text-blue-600"
                aria-label="Verified Educator"
              />
            )}
          </div>
          <div className="flex items-center gap-2 text-[11px] text-slate-500">
            <span className="truncate">@{author.handle}</span>
            <span className="h-1 w-1 rounded-full bg-slate-300 shrink-0" />
            <span className="inline-flex items-center gap-1 tabular-nums shrink-0">
              <Eye className="h-3 w-3 text-slate-400" />
              {viewsCount.toLocaleString("en-IN")} reads
            </span>
          </div>
        </div>
      </Link>

      {/* Action Pills (YouTube Style) */}
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={handleToggleHelpful}
          disabled={isVoting}
          aria-pressed={hasVoted}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer tabular-nums ${
            hasVoted
              ? "border-blue-200 bg-blue-50 text-blue-700"
              : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100"
          }`}
        >
          <ThumbsUp className="h-3.5 w-3.5" />
          <span>{helpfulCount}</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 cursor-pointer"
        >
          {copiedShare ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Share2 className="h-3.5 w-3.5" />
              <span>Share</span>
            </>
          )}
        </button>

        <Link
          href={`/creator/${author.handle}`}
          className="hidden sm:inline-flex items-center rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
        >
          View Profile
        </Link>
      </div>
    </div>
  );
}