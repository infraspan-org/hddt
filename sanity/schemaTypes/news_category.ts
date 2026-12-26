import { defineField, defineType } from 'sanity';

// Chakra colour palettes the client can pick for a category badge
export const badgeColors = ['gray', 'red', 'orange', 'yellow', 'green', 'teal', 'cyan', 'blue', 'purple', 'pink'];

export const news_category = defineType({
  name: 'news_category',
  title: 'News Categories',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      description: 'Shown on the badge and in the News page filter.',
      type: 'localized_string',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'color',
      title: 'Badge colour',
      type: 'string',
      options: {
        list: badgeColors.map((value) => ({ title: value[0].toUpperCase() + value.slice(1), value })),
      },
      initialValue: 'gray',
      validation: (r) => r.required(),
    }),
  ],
  preview: { select: { title: 'title.en', subtitle: 'color' } },
});
