import { defineField, defineType } from 'sanity';
import { marketsField } from './markets';

export const news_post = defineType({
  name: 'news_post',
  title: 'News post',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'localized_string', validation: (r) => r.required() }),
    defineField({
      name: 'slug',
      type: 'slug',
      options: { source: 'title.en' },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'published_at', type: 'datetime', validation: (r) => r.required() }),
    marketsField,
    defineField({
      name: 'category',
      type: 'string',
      options: {
        list: [
          { title: 'HDD Crossings', value: 'hdd_crossings' },
          { title: 'HDDT Social', value: 'hddt_social' },
        ],
        layout: 'radio',
      },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'excerpt', type: 'localized_text' }),
    defineField({ name: 'main_image', type: 'image', options: { hotspot: true } }),
    defineField({
      name: 'images',
      title: 'Image gallery',
      type: 'array',
      of: [
        {
          type: 'image',
          options: { hotspot: true },
          fields: [
            defineField({
              name: 'caption',
              type: 'localized_string',
              description: 'Shown under the image in the gallery.',
            }),
          ],
        },
      ],
      options: { layout: 'grid' },
    }),
    defineField({ name: 'body', type: 'localized_blocks' }),
  ],
  orderings: [{ title: 'Newest first', name: 'newest', by: [{ field: 'published_at', direction: 'desc' }] }],
  preview: { select: { title: 'title.en', media: 'main_image' } },
});
