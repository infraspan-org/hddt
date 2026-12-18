import { defineField, defineType } from "sanity";
import { marketsField } from "./markets";

export const newsPost = defineType({
  name: "newsPost",
  title: "News post",
  type: "document",
  fields: [
    defineField({ name: "title", type: "localizedString", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      type: "slug",
      options: { source: "title.en" },
      validation: (r) => r.required(),
    }),
    defineField({ name: "publishedAt", type: "datetime", validation: (r) => r.required() }),
    marketsField,
    defineField({ name: "excerpt", type: "localizedText" }),
    defineField({ name: "mainImage", type: "image", options: { hotspot: true } }),
    defineField({ name: "body", type: "localizedBlocks" }),
  ],
  orderings: [
    { title: "Newest first", name: "newest", by: [{ field: "publishedAt", direction: "desc" }] },
  ],
  preview: { select: { title: "title.en", media: "mainImage" } },
});
