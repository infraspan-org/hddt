import { defineField, defineType } from 'sanity';
import { apiVersion } from '../env';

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
    defineField({
      name: 'country',
      description: 'The country this project was done in.',
      type: 'reference',
      to: [{ type: 'country' }],
      validation: (r) => r.required(),
    }),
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
      description: 'Up to three projects. #1 gets the large block, #2 and #3 share the smaller blocks beside it.',
      type: 'number',
      options: { list: featuredRanks, layout: 'radio' },
      initialValue: 0,
      // Each rank can only be used once, so the home page has at most three featured projects
      validation: (r) =>
        r.custom(async (rank, context) => {
          if (!rank) return true;
          const id = context.document!._id.replace(/^drafts\./, '');
          const taken = await context
            .getClient({ apiVersion })
            .fetch<{ title?: string } | null>(
              `*[_type == "project" && !(_id in [$id, "drafts." + $id]) && featured_rank == $rank][0]{"title": title.en}`,
              { id, rank }
            );
          return taken
            ? `"${taken.title ?? 'Another project'}" is already featured #${rank}. Change that one first.`
            : true;
        }),
    }),
  ],
  preview: {
    select: { title: 'title.en', media: 'main_image', rank: 'featured_rank', country: 'country.name.en' },
    prepare: ({ title, media, rank, country }) => ({
      title,
      media,
      subtitle: [country, rank ? `Featured #${rank}` : undefined].filter(Boolean).join(' · ') || undefined,
    }),
  },
});
