import { defineField, defineType } from 'sanity';

// A single page for the whole site. The page heading and description are in Site text (About us fields).
export const about_page = defineType({
  name: 'about_page',
  title: 'About Us page',
  type: 'document',
  fields: [
    defineField({
      name: 'tabs',
      title: 'Timeline',
      description:
        'Each item has a title, an image and the text shown after it. The title appears over the image as you scroll.',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'about_tab',
          fields: [
            defineField({ name: 'title', type: 'localized_string', validation: (r) => r.required() }),
            defineField({
              name: 'image',
              description:
                'Optional. Shown full screen behind the title, so use a large landscape image and keep the subject centred.',
              type: 'image',
              options: { hotspot: true },
            }),
            defineField({ name: 'content', type: 'localized_blocks' }),
          ],
          preview: { select: { title: 'title.en', media: 'image' } },
        },
      ],
    }),
    defineField({
      name: 'capabilities',
      title: 'Capabilities',
      description:
        'Up to three capabilities in order. Shown as cards on the home page and as a list on the About Us page.',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'about_capability',
          fields: [
            defineField({
              name: 'title',
              description: 'Text on the home page card. Also the title of the capability on the About Us page.',
              type: 'localized_string',
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'image',
              description:
                'Shown at the top of the home page card, and beside the capability on the About Us page. It is cropped, so keep the subject centred.',
              type: 'image',
              options: { hotspot: true },
            }),
            defineField({
              name: 'content',
              title: 'Details',
              description: 'Text shown when the capability is opened on the About Us page.',
              type: 'localized_blocks',
            }),
          ],
          preview: { select: { title: 'title.en', media: 'image' } },
        },
      ],
      validation: (r) => r.max(3),
    }),
  ],
  preview: { prepare: () => ({ title: 'About Us' }) },
});
