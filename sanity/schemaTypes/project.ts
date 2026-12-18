import { defineField, defineType } from 'sanity';
import { marketsField } from './markets';

export const project = defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'localizedString', validation: (r) => r.required() }),
    defineField({
      name: 'slug',
      type: 'slug',
      options: { source: 'title.en' },
      validation: (r) => r.required(),
    }),
    marketsField,
    defineField({ name: 'summary', type: 'localizedText' }),
    defineField({ name: 'mainImage', type: 'image', options: { hotspot: true } }),
    defineField({ name: 'body', type: 'localizedBlocks' }),
  ],
  preview: { select: { title: 'title.en', media: 'mainImage' } },
});
