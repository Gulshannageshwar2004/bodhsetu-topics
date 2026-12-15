import { defineArrayMember, defineField, defineType } from "sanity";

export const subjectType = defineType({
  name: "subject",
  title: "Subjects (Explore Cards)",
  type: "document",
  groups: [
    { name: "basic", title: "1. Basic & Card Design", default: true },
    { name: "syllabus", title: "2. Complete Syllabus & Units" },
    { name: "books", title: "3. Text & Reference Books" },
    { name: "monetization", title: "4. Notes & PYQ Links" },
    { name: "seo", title: "5. Google SEO" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Subject Name (Global — No Code / No College)",
      type: "string",
      group: "basic",
      description: "e.g., Computational Mathematics, Data Structures & Algorithms, Operating Systems",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "URL Slug",
      type: "slug",
      group: "basic",
      options: { source: "title", maxLength: 96 },
      description: "Generate par click karo — e.g., computational-mathematics",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "shortDescription",
      title: "Short Description",
      type: "text",
      rows: 2,
      group: "basic",
      description: "1–2 line global summary jo Explore card aur Subject page ke top par dikhegi",
    }),
    defineField({
      name: "branchTag",
      title: "Domain / Category",
      type: "string",
      group: "basic",
      initialValue: "Computer Science",
      description: "e.g., Data Science & Math, Computer Science, AI & ML, Web Development",
    }),
    defineField({
      name: "cardColor",
      title: "Explore Card Theme Color",
      type: "string",
      group: "basic",
      initialValue: "blue",
      options: {
        list: [
          { title: "Blue (Core CS / DSA)", value: "blue" },
          { title: "Green (Data Science / AI)", value: "green" },
          { title: "Orange (Web Development)", value: "orange" },
          { title: "Purple (Mathematics / ML)", value: "purple" },
          { title: "Amber (Python / Programming)", value: "amber" },
          { title: "Rose (Java / Systems)", value: "rose" },
          { title: "Teal (Networks / Cloud)", value: "teal" },
        ],
      },
    }),
    defineField({
      name: "order",
      title: "Display Priority Order",
      type: "number",
      group: "basic",
      initialValue: 1,
      description: "Chhota number pehle dikhega (1, 2, 3...)",
    }),
    defineField({
      name: "syllabusUnits",
      title: "Complete Syllabus (Unit / Module-wise)",
      type: "array",
      group: "syllabus",
      description: "Har Unit/Module aur uske topics yahan add karo",
      of: [
        defineArrayMember({
          type: "object",
          name: "syllabusUnit",
          fields: [
            defineField({
              name: "unitNumber",
              title: "Unit / Module Number",
              type: "string",
              description: "e.g., Unit 1 ya Module 1",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "unitTitle",
              title: "Unit / Module Title",
              type: "string",
              description: "e.g., Linear Algebra",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "syllabusDetails",
              title: "Topics Covered",
              type: "text",
              rows: 4,
              description: "Is unit ke saare topics comma se separate karke likho",
            }),
          ],
          preview: {
            select: { title: "unitTitle", subtitle: "unitNumber" },
          },
        }),
      ],
    }),
    defineField({
      name: "recommendedBooks",
      title: "Text Books & Reference Books",
      type: "array",
      group: "books",
      description: "Standard Text Books aur Reference Books ki list (optional BodhSetu PDF link ke saath)",
      of: [
        defineArrayMember({
          type: "object",
          name: "bookItem",
          fields: [
            defineField({
              name: "bookType",
              title: "Book Type",
              type: "string",
              initialValue: "Text Book",
              options: {
                list: [
                  { title: "Text Book", value: "Text Book" },
                  { title: "Reference Book", value: "Reference Book" },
                ],
              },
            }),
            defineField({
              name: "bookTitle",
              title: "Book Name",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "author",
              title: "Author & Publisher",
              type: "string",
            }),
            defineField({
              name: "bookLink",
              title: "BodhSetu Free PDF Link (Optional)",
              type: "url",
              description: "Agar ye book bodhsetu.in par available hai toh uska link daalo",
            }),
          ],
          preview: {
            select: { title: "bookTitle", subtitle: "author" },
          },
        }),
      ],
    }),
    defineField({
      name: "notesUrl",
      title: "BodhSetu ₹19 Handwritten Notes Link (Optional)",
      type: "url",
      group: "monetization",
    }),
    defineField({
      name: "bookUrl",
      title: "BodhSetu Books Library Link (Optional)",
      type: "url",
      group: "monetization",
    }),
    defineField({
      name: "pyqUrl",
      title: "Practice / PYQ Papers Link (Optional)",
      type: "url",
      group: "monetization",
      initialValue: "https://bodhsetu.in/pyq",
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
      subtitle: "branchTag",
    },
  },
});