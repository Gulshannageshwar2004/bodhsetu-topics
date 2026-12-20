"use client";

import React, { useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import LinkExtension from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Check,
  Code,
  FileCode2,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Underline as UnderlineIcon,
  Undo2,
  Unlink,
  X,
} from "lucide-react";
import type { TiptapNode } from "./TiptapRenderer";

interface TiptapEditorProps {
  initialContent: TiptapNode;
  editorKey: string;
  onChange: (doc: TiptapNode) => void;
}

export const EMPTY_TIPTAP_DOC: TiptapNode = {
  type: "doc",
  content: [{ type: "paragraph" }],
};

const BLOCK_NODE_TYPES = new Set([
  "doc",
  "paragraph",
  "heading",
  "blockquote",
  "codeBlock",
  "bulletList",
  "orderedList",
  "listItem",
]);

function extractTextFromNode(node?: TiptapNode): string {
  if (!node) return "";
  if (node.type === "hardBreak") return " ";
  if (typeof node.text === "string") return node.text;
  if (!Array.isArray(node.content)) return "";
  const inner = node.content.map(extractTextFromNode).join("");
  return BLOCK_NODE_TYPES.has(node.type ?? "") ? `${inner} ` : inner;
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export default function TiptapEditor({
  initialContent,
  editorKey,
  onChange,
}: TiptapEditorProps) {
  return (
    <TiptapEditorInner
      key={editorKey}
      initialContent={initialContent}
      onChange={onChange}
    />
  );
}

function TiptapEditorInner({
  initialContent,
  onChange,
}: Omit<TiptapEditorProps, "editorKey">) {
  const safeInitial = initialContent || EMPTY_TIPTAP_DOC;
  const [wordCount, setWordCount] = useState(() =>
    countWords(extractTextFromNode(safeInitial))
  );
  const [linkBarOpen, setLinkBarOpen] = useState(false);
  const [linkInput, setLinkInput] = useState("");
  const [linkError, setLinkError] = useState<string | null>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      Underline,
      LinkExtension.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: {
          rel: "noopener noreferrer nofollow",
          class:
            "text-emerald-800 underline decoration-emerald-400 underline-offset-2",
        },
      }),
      Placeholder.configure({
        placeholder:
          "Start writing your concept explanation, worked steps, code examples, and exam tips...",
      }),
    ],
    content: safeInitial,
    editorProps: {
      attributes: {
        class:
          "min-h-[320px] sm:min-h-[420px] px-4 py-4 sm:px-6 sm:py-5 text-[15px] leading-7 text-[#1F1F1D] outline-none " +
          "[&_.is-editor-empty:first-child::before]:pointer-events-none [&_.is-editor-empty:first-child::before]:float-left [&_.is-editor-empty:first-child::before]:h-0 [&_.is-editor-empty:first-child::before]:text-[#9A9A93] [&_.is-editor-empty:first-child::before]:content-[attr(data-placeholder)] " +
          "[&_h2]:mt-6 [&_h2]:mb-2.5 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:tracking-tight [&_h2]:text-[#141413] " +
          "[&_h3]:mt-5 [&_h3]:mb-2 [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-[#141413] " +
          "[&_p]:my-2.5 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-5 " +
          "[&_blockquote]:my-4 [&_blockquote]:border-l-2 [&_blockquote]:border-[#141413] [&_blockquote]:bg-[#F7F7F5] [&_blockquote]:px-4 [&_blockquote]:py-2.5 [&_blockquote]:text-sm [&_blockquote]:text-[#4A4A46] " +
          "[&_pre]:my-4 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-[#18181B] [&_pre]:p-3.5 [&_pre]:font-mono [&_pre]:text-xs [&_pre]:text-stone-100 " +
          "[&_code]:rounded [&_code]:bg-[#EFEFEC] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.86em] [&_pre_code]:bg-transparent [&_pre_code]:p-0 " +
          "[&_hr]:my-5 [&_hr]:border-[#E4E4E0]",
      },
    },
    onUpdate: ({ editor: ed }) => {
      setWordCount(countWords(ed.getText()));
      onChange(ed.getJSON() as TiptapNode);
    },
  });

  const openLinkBar = () => {
    if (!editor) return;
    const prev = (editor.getAttributes("link").href as string) || "";
    setLinkInput(prev);
    setLinkError(null);
    setLinkBarOpen((open) => !open);
  };

  const applyLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editor) return;
    const trimmed = linkInput.trim();
    if (!trimmed) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      setLinkBarOpen(false);
      setLinkError(null);
      return;
    }
    if (!trimmed.startsWith("https://") && !trimmed.startsWith("http://")) {
      setLinkError("Link must start with https:// or http://");
      return;
    }
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: trimmed })
      .run();
    setLinkBarOpen(false);
    setLinkError(null);
  };

  const removeLink = () => {
    if (!editor) return;
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
    setLinkInput("");
    setLinkError(null);
    setLinkBarOpen(false);
  };

  if (!editor) {
    return (
      <div className="min-h-[360px] animate-pulse rounded-2xl border border-[#E4E4E0] bg-white p-5">
        <div className="h-8 w-full rounded-lg bg-[#F0F0EC]" />
        <div className="mt-5 h-4 w-2/3 rounded bg-[#F0F0EC]" />
        <div className="mt-3 h-4 w-5/6 rounded bg-[#F5F5F2]" />
      </div>
    );
  }

  const estimatedMins = Math.max(1, Math.ceil(wordCount / 200));

  const btnClass = (active: boolean) =>
    `inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-xs transition active:scale-[0.96] cursor-pointer ${
      active
        ? "border-[#141413] bg-[#141413] text-white"
        : "border-transparent bg-transparent text-[#52524E] hover:border-[#E4E4E0] hover:bg-[#EFEFEC] hover:text-[#141413]"
    }`;

  return (
    <div className="rounded-2xl border border-[#E4E4E0] bg-white">
      {/* Sticky Horizontal-Scroll Editorial Toolbar */}
      <div className="sticky top-14 z-10 rounded-t-2xl border-b border-[#E4E4E0] bg-[#FAFAF8]/95 backdrop-blur-sm">
        <div className="relative">
          <div
            role="toolbar"
            aria-label="Formatting options"
            className="flex items-center gap-1 overflow-x-auto px-2.5 py-2 pr-9 sm:pr-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <button
              type="button"
              title="Heading 2"
              aria-label="Heading 2"
              aria-pressed={editor.isActive("heading", { level: 2 })}
              onClick={() =>
                editor.chain().focus().toggleHeading({ level: 2 }).run()
              }
              className={btnClass(editor.isActive("heading", { level: 2 }))}
            >
              <Heading2 className="h-4 w-4" strokeWidth={1.85} />
            </button>
            <button
              type="button"
              title="Heading 3"
              aria-label="Heading 3"
              aria-pressed={editor.isActive("heading", { level: 3 })}
              onClick={() =>
                editor.chain().focus().toggleHeading({ level: 3 }).run()
              }
              className={btnClass(editor.isActive("heading", { level: 3 }))}
            >
              <Heading3 className="h-4 w-4" strokeWidth={1.85} />
            </button>

            <span className="mx-1 h-4 w-px shrink-0 bg-[#E4E4E0]" />

            <button
              type="button"
              title="Bold"
              aria-label="Bold"
              aria-pressed={editor.isActive("bold")}
              onClick={() => editor.chain().focus().toggleBold().run()}
              className={btnClass(editor.isActive("bold"))}
            >
              <Bold className="h-4 w-4" strokeWidth={1.85} />
            </button>
            <button
              type="button"
              title="Italic"
              aria-label="Italic"
              aria-pressed={editor.isActive("italic")}
              onClick={() => editor.chain().focus().toggleItalic().run()}
              className={btnClass(editor.isActive("italic"))}
            >
              <Italic className="h-4 w-4" strokeWidth={1.85} />
            </button>
            <button
              type="button"
              title="Underline"
              aria-label="Underline"
              aria-pressed={editor.isActive("underline")}
              onClick={() => editor.chain().focus().toggleUnderline().run()}
              className={btnClass(editor.isActive("underline"))}
            >
              <UnderlineIcon className="h-4 w-4" strokeWidth={1.85} />
            </button>
            <button
              type="button"
              title="Inline Code"
              aria-label="Inline Code"
              aria-pressed={editor.isActive("code")}
              onClick={() => editor.chain().focus().toggleCode().run()}
              className={btnClass(editor.isActive("code"))}
            >
              <Code className="h-4 w-4" strokeWidth={1.85} />
            </button>

            <span className="mx-1 h-4 w-px shrink-0 bg-[#E4E4E0]" />

            <button
              type="button"
              title="Bullet List"
              aria-label="Bullet List"
              aria-pressed={editor.isActive("bulletList")}
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              className={btnClass(editor.isActive("bulletList"))}
            >
              <List className="h-4 w-4" strokeWidth={1.85} />
            </button>
            <button
              type="button"
              title="Numbered List"
              aria-label="Numbered List"
              aria-pressed={editor.isActive("orderedList")}
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              className={btnClass(editor.isActive("orderedList"))}
            >
              <ListOrdered className="h-4 w-4" strokeWidth={1.85} />
            </button>
            <button
              type="button"
              title="Exam Tip / Callout"
              aria-label="Exam Tip Callout"
              aria-pressed={editor.isActive("blockquote")}
              onClick={() => editor.chain().focus().toggleBlockquote().run()}
              className={btnClass(editor.isActive("blockquote"))}
            >
              <Quote className="h-4 w-4" strokeWidth={1.85} />
            </button>
            <button
              type="button"
              title="Code Block"
              aria-label="Code Block"
              aria-pressed={editor.isActive("codeBlock")}
              onClick={() => editor.chain().focus().toggleCodeBlock().run()}
              className={btnClass(editor.isActive("codeBlock"))}
            >
              <FileCode2 className="h-4 w-4" strokeWidth={1.85} />
            </button>
            <button
              type="button"
              title="Insert Link"
              aria-label="Insert Link"
              aria-pressed={editor.isActive("link") || linkBarOpen}
              onClick={openLinkBar}
              className={btnClass(editor.isActive("link") || linkBarOpen)}
            >
              <Link2 className="h-4 w-4" strokeWidth={1.85} />
            </button>
            <button
              type="button"
              title="Section Divider"
              aria-label="Section Divider"
              onClick={() => editor.chain().focus().setHorizontalRule().run()}
              className={btnClass(false)}
            >
              <Minus className="h-4 w-4" strokeWidth={1.85} />
            </button>

            <span className="mx-1 h-4 w-px shrink-0 bg-[#E4E4E0]" />

            <button
              type="button"
              title="Undo"
              aria-label="Undo"
              onClick={() => editor.chain().focus().undo().run()}
              disabled={!editor.can().undo()}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#52524E] hover:bg-[#EFEFEC] hover:text-[#141413] disabled:opacity-30 cursor-pointer"
            >
              <Undo2 className="h-4 w-4" strokeWidth={1.85} />
            </button>
            <button
              type="button"
              title="Redo"
              aria-label="Redo"
              onClick={() => editor.chain().focus().redo().run()}
              disabled={!editor.can().redo()}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#52524E] hover:bg-[#EFEFEC] hover:text-[#141413] disabled:opacity-30 cursor-pointer"
            >
              <Redo2 className="h-4 w-4" strokeWidth={1.85} />
            </button>
          </div>

          {/* Mobile Right-Edge Scroll Fade Cue */}
          <div
            aria-hidden="true"
            className="pointer-events-none sm:hidden absolute right-0 top-0 bottom-0 w-8 rounded-tr-2xl bg-gradient-to-l from-[#FAFAF8] via-[#FAFAF8]/85 to-transparent"
          />
        </div>

        {/* Inline Link Input Bar */}
        {linkBarOpen && (
          <form
            onSubmit={applyLink}
            className="border-t border-[#EFEFEC] bg-white px-3 py-2.5 space-y-1.5"
          >
            <div className="flex items-center gap-1.5">
              <input
                type="url"
                autoFocus
                value={linkInput}
                onChange={(e) => {
                  setLinkInput(e.target.value);
                  if (linkError) setLinkError(null);
                }}
                placeholder="https://example.com"
                className="min-w-0 flex-1 rounded-lg border border-[#E4E4E0] bg-[#FAFAF8] px-2.5 py-1.5 text-base sm:text-xs text-[#141413] outline-none focus:border-[#141413] focus:bg-white"
              />
              <button
                type="submit"
                aria-label="Apply link"
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-[#141413] px-2.5 text-xs font-semibold text-white hover:bg-[#2A2A27] cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Apply</span>
              </button>
              {editor.isActive("link") && (
                <button
                  type="button"
                  onClick={removeLink}
                  aria-label="Remove link"
                  title="Remove link"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                >
                  <Unlink className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setLinkBarOpen(false);
                  setLinkError(null);
                }}
                aria-label="Close link bar"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E4E4E0] bg-white text-[#6B6B66] hover:text-[#141413] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            {linkError && (
              <p className="text-[11px] font-medium text-red-700">
                {linkError}
              </p>
            )}
          </form>
        )}
      </div>

      {/* Writing Canvas */}
      <EditorContent editor={editor} />

      {/* Quiet Editorial Status Footer */}
      <div className="flex items-center justify-between rounded-b-2xl border-t border-[#EFEFEC] bg-[#FAFAF8] px-4 py-2 text-[11px] text-[#7A7A74] tabular-nums">
        <span>
          {wordCount.toLocaleString("en-IN")}{" "}
          {wordCount === 1 ? "word" : "words"}
        </span>
        <span>~{estimatedMins} min read</span>
      </div>
    </div>
  );
}