"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

interface TiptapMark {
  type: string;
  attrs?: Record<string, unknown>;
}

export interface TiptapNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: TiptapNode[];
  marks?: TiptapMark[];
  text?: string;
}

function isSafeHref(url: unknown): url is string {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  return (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    (trimmed.startsWith("/") && !trimmed.startsWith("//"))
  );
}

function isSafeImageSrc(url: unknown): url is string {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  return trimmed.startsWith("https://") || trimmed.startsWith("http://");
}

function CodeBlockCard({
  code,
  language,
}: {
  code: string;
  language?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard restrictions
    }
  };

  return (
    <div className="my-5 overflow-hidden rounded-xl border border-slate-800 bg-slate-950 text-slate-100">
      <div className="flex items-center justify-between border-b border-slate-800/90 bg-slate-900/90 px-3.5 py-2 text-[11px] font-semibold text-slate-400">
        <span className="uppercase tracking-wider">
          {language || "code"}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded-md border border-slate-700/80 bg-slate-800/80 px-2 py-0.5 text-[11px] font-semibold text-slate-200 transition hover:bg-slate-700 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-400" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              Copy
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-3.5 sm:p-4 text-[12.5px] sm:text-[13px] leading-relaxed font-mono text-slate-100">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function extractPlainText(nodes?: TiptapNode[]): string {
  if (!Array.isArray(nodes)) return "";
  return nodes
    .map((n) => {
      if (typeof n.text === "string") return n.text;
      if (n.type === "hardBreak") return "\n";
      return extractPlainText(n.content);
    })
    .join("");
}

function renderMarks(text: string, marks?: TiptapMark[], keyPrefix = "m"): React.ReactNode {
  if (!Array.isArray(marks) || marks.length === 0) return text;

  return marks.reduce<React.ReactNode>((acc, mark, idx) => {
    const k = `${keyPrefix}-${idx}`;
    switch (mark.type) {
      case "bold":
        return (
          <strong key={k} className="font-bold text-slate-950">
            {acc}
          </strong>
        );
      case "italic":
        return <em key={k}>{acc}</em>;
      case "underline":
        return <u key={k}>{acc}</u>;
      case "strike":
        return <s key={k}>{acc}</s>;
      case "code":
        return (
          <code
            key={k}
            className="rounded-md border border-slate-200/90 bg-slate-100 px-1.5 py-0.5 font-mono text-[0.86em] font-semibold text-slate-900"
          >
            {acc}
          </code>
        );
      case "link": {
        const href = mark.attrs?.href;
        if (!isSafeHref(href)) return acc;
        const isExternal = href.startsWith("http://") || href.startsWith("https://");
        return (
          <a
            key={k}
            href={href}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer nofollow" : undefined}
            className="font-semibold text-blue-600 underline decoration-blue-300 underline-offset-2 hover:text-blue-700"
          >
            {acc}
          </a>
        );
      }
      default:
        return acc;
    }
  }, text);
}

function renderNode(node: TiptapNode, key: string): React.ReactNode {
  if (!node || typeof node !== "object") return null;

  const children = Array.isArray(node.content)
    ? node.content.map((child, idx) => renderNode(child, `${key}-${idx}`))
    : null;

  switch (node.type) {
    case "doc":
      return <div key={key}>{children}</div>;

    case "text":
      return (
        <React.Fragment key={key}>
          {renderMarks(node.text || "", node.marks, key)}
        </React.Fragment>
      );

    case "hardBreak":
      return <br key={key} />;

    case "paragraph":
      return (
        <p
          key={key}
          className="my-3.5 text-[15px] leading-7 text-slate-700 sm:text-base sm:leading-[1.8]"
        >
          {children}
        </p>
      );

    case "heading": {
      const level = Number(node.attrs?.level) || 2;
      if (level <= 2) {
        return (
          <h2
            key={key}
            className="mt-7 mb-3 border-b border-slate-100 pb-2 text-lg font-extrabold tracking-tight text-slate-950 sm:text-xl"
          >
            {children}
          </h2>
        );
      }
      if (level === 3) {
        return (
          <h3
            key={key}
            className="mt-6 mb-2 text-base font-bold tracking-tight text-slate-950 sm:text-lg"
          >
            {children}
          </h3>
        );
      }
      return (
        <h4
          key={key}
          className="mt-5 mb-2 text-sm font-bold text-slate-900 sm:text-base"
        >
          {children}
        </h4>
      );
    }

    case "bulletList":
      return (
        <ul
          key={key}
          className="my-3.5 list-disc space-y-1.5 pl-5 text-[15px] leading-7 text-slate-700 sm:text-base"
        >
          {children}
        </ul>
      );

    case "orderedList":
      return (
        <ol
          key={key}
          className="my-3.5 list-decimal space-y-1.5 pl-5 text-[15px] leading-7 text-slate-700 sm:text-base"
        >
          {children}
        </ol>
      );

    case "listItem":
      return (
        <li key={key} className="pl-1 [&>p]:my-1">
          {children}
        </li>
      );

    case "blockquote":
      return (
        <blockquote
          key={key}
          className="my-4 rounded-r-xl border-l-4 border-blue-600 bg-blue-50/50 px-4 py-3 text-sm leading-relaxed text-slate-700 [&>p]:my-1"
        >
          {children}
        </blockquote>
      );

    case "codeBlock": {
      const codeText = extractPlainText(node.content);
      const language =
        typeof node.attrs?.language === "string"
          ? node.attrs.language.slice(0, 24)
          : undefined;
      return <CodeBlockCard key={key} code={codeText} language={language} />;
    }

    case "horizontalRule":
      return <hr key={key} className="my-6 border-slate-200/80" />;

    case "table":
      return (
        <div
          key={key}
          className="my-5 overflow-x-auto rounded-xl border border-slate-200/90"
        >
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm">
            <tbody className="divide-y divide-slate-100 bg-white">
              {children}
            </tbody>
          </table>
        </div>
      );

    case "tableRow":
      return <tr key={key}>{children}</tr>;

    case "tableHeader":
      return (
        <th
          key={key}
          className="bg-slate-50 px-3.5 py-2.5 font-bold text-slate-900 [&>p]:my-0"
        >
          {children}
        </th>
      );

    case "tableCell":
      return (
        <td
          key={key}
          className="px-3.5 py-2.5 text-slate-700 align-top [&>p]:my-0"
        >
          {children}
        </td>
      );

    case "image": {
      const src = node.attrs?.src;
      if (!isSafeImageSrc(src)) return null;
      const alt =
        typeof node.attrs?.alt === "string"
          ? node.attrs.alt.slice(0, 180)
          : "Diagram";
      return (
        <figure key={key} className="my-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt}
            loading="lazy"
            className="mx-auto max-h-[460px] w-auto rounded-xl border border-slate-200/80 bg-white object-contain"
          />
          {alt && alt !== "Diagram" && (
            <figcaption className="mt-2 text-center text-xs text-slate-500">
              {alt}
            </figcaption>
          )}
        </figure>
      );
    }

    default:
      return children ? <div key={key}>{children}</div> : null;
  }
}

export default function TiptapRenderer({
  content,
}: {
  content?: TiptapNode | null;
}) {
  if (!content || content.type !== "doc") {
    return (
      <p className="text-sm text-slate-500">
        Guide content is being formatted.
      </p>
    );
  }
  return <div className="min-w-0 break-words">{renderNode(content, "doc")}</div>;
}