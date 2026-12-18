import { defineField, defineType } from 'sanity';
import { marketsField } from './markets';

export const project = defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'localized_string', validation: (r) => r.required() }),
    defineField({
      name: 'slug',
      type: 'slug',
      options: { source: 'title.en' },
      validation: (r) => r.required(),
    }),
    marketsField,
    defineField({ name: 'summary', type: 'localized_text' }),
    defineField({ name: 'main_image', type: 'image', options: { hotspot: true } }),
    defineField({ name: 'body', type: 'localized_blocks' }),
  ],
  preview: { select: { title: 'title.en', media: 'main_image' } },
});
