"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, ChevronDown, Layers, Search } from "lucide-react";

export interface SwitcherSubject {
  _id: string;
  title: string;
  slug: string;
  branchTag?: string;
  topicCount?: number;
}

interface SubjectSwitcherProps {
  subjects: SwitcherSubject[];
  currentSlug: string;
  currentTitle: string;
}

export default function SubjectSwitcher({
  subjects,
  currentSlug,
  currentTitle,
}: SubjectSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const filteredSubjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return subjects;
    return subjects.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        (s.branchTag || "").toLowerCase().includes(q)
    );
  }, [subjects, query]);

  if (subjects.length <= 1) return null;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950 cursor-pointer"
      >
        <Layers className="h-3.5 w-3.5 text-blue-600 shrink-0" />
        <span className="max-w-[150px] truncate sm:max-w-[200px]">
          {currentTitle}
        </span>
        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500 tabular-nums">
          {subjects.length}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label="Switch subject"
          className="absolute left-0 sm:left-auto sm:right-0 top-10 z-50 w-72 sm:w-80 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl"
        >
          {subjects.length > 4 && (
            <div className="border-b border-slate-100 p-2.5">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  maxLength={60}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter subjects..."
                  className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-1.5 pl-8 pr-3 text-xs font-medium text-slate-800 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:bg-white transition"
                />
              </div>
            </div>
          )}

          <div className="max-h-64 overflow-y-auto p-1.5">
            {filteredSubjects.length === 0 ? (
              <p className="py-5 text-center text-xs font-medium text-slate-400">
                No matching subject found.
              </p>
            ) : (
              filteredSubjects.map((item) => {
                const isActive = item.slug === currentSlug;
                const count = Number(item.topicCount) || 0;
                return (
                  <Link
                    key={item._id}
                    href={`/${item.slug}`}
                    onClick={() => {
                      setIsOpen(false);
                      setQuery("");
                    }}
                    className={`flex items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left transition ${
                      isActive
                        ? "bg-blue-50/80 text-blue-900"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <div className="min-w-0">
                      <p
                        className={`truncate text-xs font-bold ${
                          isActive ? "text-blue-700" : "text-slate-900"
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="mt-0.5 truncate text-[10px] font-medium text-slate-500">
                        {item.branchTag || "Engineering"} ·{" "}
                        {count > 0
                          ? `${count} ${count === 1 ? "topic" : "topics"}`
                          : "Syllabus"}
                      </p>
                    </div>
                    {isActive && (
                      <Check className="h-4 w-4 shrink-0 text-blue-600" />
                    )}
                  </Link>
                );
              })
            )}
          </div>

          <div className="border-t border-slate-100 bg-slate-50/70 p-2">
            <Link
              href="/"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-white hover:text-blue-700"
            >
              <span>View all subjects</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
