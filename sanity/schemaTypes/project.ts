import { defineField, defineType } from 'sanity';
import { apiVersion } from '../env';
import { marketsField } from './markets';

const featuredRanks = [
  { title: 'Not featured', value: 0 },
  { title: '1 (large block)', value: 1 },
  { title: '2 (small block)', value: 2 },
  { title: '3 (small block)', value: 3 },
];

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
    defineField({ name: 'main_image', type: 'image', options: { hotspot: true }, validation: (r) => r.required() }),
    defineField({
      name: 'images',
      title: 'More images',
      type: 'array',
      of: [{ type: 'image', options: { hotspot: true } }],
      options: { layout: 'grid' },
    }),
    defineField({
      name: 'featured_rank',
      title: 'Featured on the home page',
      description:
        'Up to three projects per country. #1 gets the large block, #2 and #3 share the smaller blocks beside it.',
      type: 'number',
      options: { list: featuredRanks, layout: 'radio' },
      initialValue: 0,
      // Each rank can only be used once per country, so every site has at most three featured projects
      validation: (r) =>
        r.custom(async (rank, context) => {
          const markets = (context.document?.markets as string[] | undefined) ?? [];
          if (!rank || markets.length === 0) return true;
          const id = context.document!._id.replace(/^drafts\./, '');
          const taken = await context.getClient({ apiVersion }).fetch<{ title?: string } | null>(
            `*[_type == "project" && !(_id in [$id, "drafts." + $id]) && featured_rank == $rank
                && count(markets[@ in $markets]) > 0][0]{"title": title.en}`,
            { id, rank, markets }
          );
          return taken
            ? `"${taken.title ?? 'Another project'}" is already featured #${rank} in one of the same countries. Change that one first.`
            : true;
        }),
    }),
  ],
  preview: {
    select: { title: 'title.en', media: 'main_image', rank: 'featured_rank' },
    prepare: ({ title, media, rank }) => ({ title, media, subtitle: rank ? `Featured #${rank}` : undefined }),
  },
});
