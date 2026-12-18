import { defineField, defineType } from "sanity";
import { languages } from "../env";

export const localizedString = defineType({
  name: "localizedString",
  title: "Localized string",
  type: "object",
  fields: languages.map((l) =>
    defineField({ name: l.id, title: l.title, type: "string" }),
  ),
});

export const localizedText = defineType({
  name: "localizedText",
  title: "Localized text",
  type: "object",
  fields: languages.map((l) =>
    defineField({ name: l.id, title: l.title, type: "text", rows: 4 }),
  ),
});

export const localizedBlocks = defineType({
  name: "localizedBlocks",
  title: "Localized rich text",
  type: "object",
  fields: languages.map((l) =>
    defineField({
      name: l.id,
      title: l.title,
      type: "array",
      of: [{ type: "block" }, { type: "image", options: { hotspot: true } }],
    }),
  ),
});
