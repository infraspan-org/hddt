import { defineField, defineType } from 'sanity';
import { markets } from './markets';

// One document per country. The page heading and description are in Site text (About us fields).
export const about_page = defineType({
  name: 'about_page',
  title: 'About Us page',
  type: 'document',
  fields: [
    defineField({
      name: 'market',
      title: 'Country',
      description: 'The country site this About Us content is shown on. Create one per country.',
      type: 'string',
      options: { list: markets, layout: 'radio' },
      validation: (r) =>
        r.required().custom(async (market, context) => {
          if (!market) return true;
          const id = context.document!._id.replace(/^drafts\./, '');
          const taken = await context
            .getClient({ apiVersion: '2026-12-01' })
            .fetch<boolean>(
              `count(*[_type == "about_page" && market == $market && !(_id in [$id, "drafts." + $id])]) > 0`,
              {
                market,
                id,
              }
            );
          return taken ? 'There is already an About Us page for this country.' : true;
        }),
    }),
    defineField({
      name: 'images',
      title: 'Images',
      description: 'Up to three images shown under the description.',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'about_image',
          fields: [
            defineField({ name: 'image', type: 'image', options: { hotspot: true }, validation: (r) => r.required() }),
            defineField({ name: 'alt', title: 'Description of the image', type: 'localized_string' }),
          ],
          preview: { select: { media: 'image', title: 'alt.en' } },
        },
      ],
      validation: (r) => r.max(3),
    }),
    defineField({
      name: 'tabs',
      title: 'Tabs',
      description: 'Each tab has a title and the text shown when it is selected.',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'about_tab',
          fields: [
            defineField({ name: 'title', type: 'localized_string', validation: (r) => r.required() }),
            defineField({ name: 'content', type: 'localized_text' }),
          ],
          preview: { select: { title: 'title.en' } },
        },
      ],
    }),
    defineField({
      name: 'capabilities',
      title: 'Capabilities',
      description:
        'Up to three capabilities for this country, in order. Shown as cards on the home page and as a list on the About Us page.',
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
              type: 'localized_text',
            }),
          ],
          preview: { select: { title: 'title.en', subtitle: 'content.en', media: 'image' } },
        },
      ],
      validation: (r) => r.max(3),
    }),
  ],
  preview: { select: { market: 'market' }, prepare: ({ market }) => ({ title: `About Us (${market ?? '?'})` }) },
});
