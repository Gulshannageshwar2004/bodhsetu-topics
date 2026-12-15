import { defineArrayMember, defineField, defineType } from "sanity";

export const topicType = defineType({
  name: "topic",
  title: "Topics (Step-by-Step Learning)",
  type: "document",
  groups: [
    { name: "setup", title: "1. Subject & Unit Setup", default: true },
    { name: "article", title: "2. Full Article, Code & Tables" },
    { name: "exam", title: "3. Exam FAQs & Video/PDF" },
    { name: "seo", title: "4. Google SEO" },
  ],
    fields: [
        defineField({
        name: "title",
        title: "Topic Title",
        type: "string",
        group: "setup",
        description: "e.g., Binary Search Algorithm with C++ & Python Code",
        validation: (rule) => rule.required(),
        }),
        defineField({
        name: "slug",
        title: "URL Slug",
        type: "slug",
        group: "setup",
        options: { source: "title", maxLength: 96 },
        validation: (rule) => rule.required(),
        }),
        defineField({
        name: "subject",
        title: "Select Subject",
        type: "reference",
        group: "setup",
        to: [{ type: "subject" }],
        validation: (rule) => rule.required(),
        }),
        defineField({
        name: "unitName",
        title: "Unit / Chapter Name",
        type: "string",
        group: "setup",
        description: "e.g., Unit 1: Searching & Sorting (same naam wale topics ek group mein dikhenge)",
        validation: (rule) => rule.required(),
        }),
        defineField({
        name: "order",
        title: "Step Number (Order in Unit)",
        type: "number",
        group: "setup",
        initialValue: 1,
        }),
        defineField({
        name: "difficulty",
        title: "Level / Exam Tag",
        type: "string",
        group: "setup",
        initialValue: "Beginner",
        options: {
            list: [
            { title: "Beginner", value: "Beginner" },
            { title: "Intermediate", value: "Intermediate" },
            { title: "Exam Important", value: "Exam Important" },
            ],
        },
        }),
        defineField({
        name: "readTime",
        title: "Estimated Read Time (Minutes)",
        type: "number",
        group: "setup",
        initialValue: 5,
        }),
        defineField({
        name: "quickSummary",
        title: "Quick 2-Line Definition (Google AI Overview Box)",
        type: "text",
        rows: 3,
        group: "article",
        description: "Simple 2-line answer jo topic ke start mein highlight box aur Google snippet mein dikhega",
        validation: (rule) => rule.required(),
        }),
        defineField({
        name: "content",
        title: "Full Topic Explanation (Text, Diagrams, Code, Tables, Tips)",
        type: "array",
        group: "article",
        of: [
            defineArrayMember({ type: "block" }),
            defineArrayMember({
            type: "image",
            title: "Diagram / Image",
            options: { hotspot: true },
            fields: [
                defineField({
                name: "alt",
                title: "Diagram Caption / Alt Text",
                type: "string",
                }),
            ],
            }),
            defineArrayMember({
            type: "object",
            name: "calloutBox",
            title: "Highlight Box (Exam Tip / Formula / Note)",
            fields: [
                defineField({
                name: "boxType",
                title: "Box Style",
                type: "string",
                initialValue: "tip",
                options: {
                    list: [
                    { title: "Exam Tip (Green)", value: "tip" },
                    { title: "Key Formula / Definition (Blue)", value: "formula" },
                    { title: "Common Mistake / Warning (Amber)", value: "warning" },
                    ],
                },
                }),
                defineField({
                name: "heading",
                title: "Box Heading",
                type: "string",
                initialValue: "RGPV Exam Tip",
                }),
                defineField({
                name: "body",
                title: "Box Content",
                type: "text",
                rows: 3,
                }),
            ],
            preview: {
                select: { title: "heading", subtitle: "body" },
            },
            }),
            defineArrayMember({
            type: "object",
            name: "codeBlock",
            title: "Code Block",
            fields: [
                defineField({
                name: "filename",
                title: "Tab / File Title (Optional)",
                type: "string",
                description: "e.g., binary_search.cpp",
                }),
                defineField({
                name: "language",
                title: "Programming Language",
                type: "string",
                initialValue: "cpp",
                options: {
                    list: [
                    { title: "C++", value: "cpp" },
                    { title: "Python", value: "python" },
                    { title: "Java", value: "java" },
                    { title: "C", value: "c" },
                    { title: "JavaScript / TypeScript", value: "javascript" },
                    { title: "SQL", value: "sql" },
                    { title: "HTML / CSS", value: "html" },
                    { title: "Pseudocode / Algorithm", value: "text" },
                    ],
                },
                }),
                defineField({
                name: "code",
                title: "Code",
                type: "text",
                rows: 10,
                }),
            ],
            preview: {
                select: { title: "language", subtitle: "filename" },
            },
            }),
            defineArrayMember({
            type: "object",
            name: "comparisonTable",
            title: "Comparison / Complexity Table",
            fields: [
                defineField({
                name: "tableTitle",
                title: "Table Heading (e.g., Time & Space Complexity)",
                type: "string",
                }),
                defineField({
                name: "headers",
                title: "Column Headers",
                type: "array",
                of: [{ type: "string" }],
                description: "e.g., Case, Time Complexity, Space Complexity",
                }),
                defineField({
                name: "rows",
                title: "Table Rows",
                type: "array",
                of: [
                    defineArrayMember({
                    type: "object",
                    name: "tableRow",
                    fields: [
                        defineField({
                        name: "cells",
                        title: "Row Values (Left to Right)",
                        type: "array",
                        of: [{ type: "string" }],
                        }),
                    ],
                    preview: {
                        select: { cells: "cells" },
                        prepare({ cells }) {
                        return { title: Array.isArray(cells) ? cells.join(" | ") : "Row" };
                        },
                    },
                    }),
                ],
                }),
            ],
            preview: {
                select: { title: "tableTitle" },
            },
            }),
        ],
        }),
        defineField({
        name: "youtubeUrl",
        title: "YouTube Explanation Video URL (Optional)",
        type: "url",
        group: "exam",
        description: "Agar is topic par video lecture link dena ho",
        }),
        defineField({
        name: "faqs",
        title: "Important University / Viva Questions (FAQs)",
        type: "array",
        group: "exam",
        description: "Google FAQ Rich Results aur exam revision ke liye",
        of: [
            defineArrayMember({
            type: "object",
            name: "faqItem",
            fields: [
                defineField({ name: "question", title: "Question", type: "string" }),
                defineField({ name: "answer", title: "Short Exam Answer", type: "text", rows: 3 }),
            ],
            preview: {
                select: { title: "question", subtitle: "answer" },
            },
            }),
        ],
        }),
        defineField({
        name: "seoTitle",
        title: "Custom Google SEO Title (Optional)",
        type: "string",
        group: "seo",
        }),
        defineField({
        name: "seoDescription",
        title: "Custom Google Meta Description (Optional)",
        type: "text",
        rows: 2,
        group: "seo",
        }),
    ],
    preview: {
        select: {
        title: "title",
        subtitle: "unitName",
        },
    },
    });