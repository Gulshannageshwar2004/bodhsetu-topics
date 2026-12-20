"use client";

import React, { useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import LinkExtension from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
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

export default function TiptapEditor({
  initialContent,
  editorKey,
  onChange,
}: TiptapEditorProps) {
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
          class: "text-emerald-800 underline decoration-emerald-400 underline-offset-2",
        },
      }),
      Placeholder.configure({
        placeholder:
          "Start writing your concept explanation, worked steps, code examples, and exam tips...",
      }),
    ],
    content: initialContent,
    editorProps: {
      attributes: {
        class:
          "min-h-[300px] sm:min-h-[380px] px-4 py-4 sm:px-6 sm:py-5 text-[15px] leading-7 text-[#1F1F1D] outline-none " +
          "[&_h2]:mt-6 [&_h2]:mb-2.5 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:tracking-tight [&_h2]:text-[#141413] " +
          "[&_h3]:mt-5 [&_h3]:mb-2 [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-[#141413] " +
          "[&_p]:my-2.5 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-5 " +
          "[&_blockquote]:my-4 [&_blockquote]:border-l-2 [&_blockquote]:border-[#141413] [&_blockquote]:bg-[#F7F7F5] [&_blockquote]:px-4 [&_blockquote]:py-2.5 [&_blockquote]:text-sm [&_blockquote]:text-[#4A4A46] " +
          "[&_pre]:my-4 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-[#18181B] [&_pre]:p-3.5 [&_pre]:font-mono [&_pre]:text-xs [&_pre]:text-stone-100 " +
          "[&_code]:rounded [&_code]:bg-[#EFEFEC] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.86em] [&_pre_code]:bg-transparent [&_pre_code]:p-0 " +
          "[&_hr]:my-5 [&_hr]:border-[#E4E4E0]",
      },
    },
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getJSON() as TiptapNode);
    },
  });

  // Sync editor when user switches between drafts or starts a new guide
  useEffect(() => {
    if (!editor) return;
    editor.commands.setContent(initialContent || EMPTY_TIPTAP_DOC, {
      emitUpdate: false,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editorKey, editor]);

  const handleSetLink = () => {
    if (!editor) return;
    const prev = (editor.getAttributes("link").href as string) || "";
    const url = window.prompt("Enter link URL (https://...)", prev);
    if (url === null) return;
    const trimmed = url.trim();
    if (!trimmed) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    if (!trimmed.startsWith("https://") && !trimmed.startsWith("http://")) {
      window.alert("URL must start with https:// or http://");
      return;
    }
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: trimmed })
      .run();
  };

  if (!editor) {
    return (
      <div className="min-h-[340px] animate-pulse rounded-xl border border-[#E4E4E0] bg-white p-5">
        <div className="h-8 w-full rounded bg-[#F0F0EC]" />
        <div className="mt-5 h-4 w-2/3 rounded bg-[#F0F0EC]" />
        <div className="mt-3 h-4 w-5/6 rounded bg-[#F5F5F2]" />
      </div>
    );
  }

  const btnClass = (active: boolean) =>
    `inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-xs transition cursor-pointer ${
      active
        ? "border-[#141413] bg-[#141413] text-white"
        : "border-transparent bg-transparent text-[#52524E] hover:border-[#E4E4E0] hover:bg-[#F7F7F5] hover:text-[#141413]"
    }`;

  return (
    <div className="overflow-hidden rounded-xl border border-[#E4E4E0] bg-white">
      {/* Sticky Mobile-Scrollable Editorial Toolbar */}
      <div className="sticky top-0 z-10 flex items-center gap-1 overflow-x-auto border-b border-[#E4E4E0] bg-[#FAFAF8] px-2.5 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button
          type="button"
          title="Heading 2"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={btnClass(editor.isActive("heading", { level: 2 }))}
        >
          <Heading2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          title="Heading 3"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className={btnClass(editor.isActive("heading", { level: 3 }))}
        >
          <Heading3 className="h-4 w-4" />
        </button>

        <span className="mx-1 h-4 w-px shrink-0 bg-[#E4E4E0]" />

        <button
          type="button"
          title="Bold"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={btnClass(editor.isActive("bold"))}
        >
          <Bold className="h-4 w-4" />
        </button>
        <button
          type="button"
          title="Italic"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={btnClass(editor.isActive("italic"))}
        >
          <Italic className="h-4 w-4" />
        </button>
        <button
          type="button"
          title="Underline"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={btnClass(editor.isActive("underline"))}
        >
          <UnderlineIcon className="h-4 w-4" />
        </button>
        <button
          type="button"
          title="Inline Code"
          onClick={() => editor.chain().focus().toggleCode().run()}
          className={btnClass(editor.isActive("code"))}
        >
          <Code className="h-4 w-4" />
        </button>

        <span className="mx-1 h-4 w-px shrink-0 bg-[#E4E4E0]" />

        <button
          type="button"
          title="Bullet List"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={btnClass(editor.isActive("bulletList"))}
        >
          <List className="h-4 w-4" />
        </button>
        <button
          type="button"
          title="Numbered List"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={btnClass(editor.isActive("orderedList"))}
        >
          <ListOrdered className="h-4 w-4" />
        </button>
        <button
          type="button"
          title="Exam Tip / Callout Quote"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={btnClass(editor.isActive("blockquote"))}
        >
          <Quote className="h-4 w-4" />
        </button>
        <button
          type="button"
          title="Code Block"
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          className={btnClass(editor.isActive("codeBlock"))}
        >
          <FileCode2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          title="Insert Link"
          onClick={handleSetLink}
          className={btnClass(editor.isActive("link"))}
        >
          <Link2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          title="Divider"
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          className={btnClass(false)}
        >
          <Minus className="h-4 w-4" />
        </button>

        <span className="mx-1 h-4 w-px shrink-0 bg-[#E4E4E0]" />

        <button
          type="button"
          title="Undo"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#52524E] hover:bg-[#F7F7F5] hover:text-[#141413] disabled:opacity-35 cursor-pointer"
        >
          <Undo2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          title="Redo"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#52524E] hover:bg-[#F7F7F5] hover:text-[#141413] disabled:opacity-35 cursor-pointer"
        >
          <Redo2 className="h-4 w-4" />
        </button>
      </div>

      {/* Writing Area */}
      <EditorContent editor={editor} />
    </div>
  );
}