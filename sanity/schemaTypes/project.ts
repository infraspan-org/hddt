import { defineField, defineType } from 'sanity';
import { apiVersion } from '../env';
import { countryOptions } from '../lib/countryCodes';

const groundConditions = ['Rock', 'Clay', 'Sand', 'Gravel', 'Cobbles', 'Silt', 'Mixed ground'];

const MAX_FEATURED = 6;

export const project = defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Project title', type: 'localized_string', validation: (r) => r.required() }),
    defineField({
      name: 'slug',
      type: 'slug',
      options: { source: 'title.en' },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'year',
      type: 'number',
      validation: (r) => r.required().integer().min(1950).max(2100),
    }),
    defineField({
      name: 'country',
      description: 'Any country in the world. This is separate from the countries HDDT has offices in.',
      type: 'string',
      options: { list: countryOptions },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'operation',
      title: 'Local operation',
      description: 'The HDDT operation that worked on this project. The project is listed on that location’s page.',
      type: 'reference',
      to: [{ type: 'country' }],
      options: { filter: 'has_page != false' },
    }),
    defineField({
      name: 'crossing_id',
      title: 'Crossing / reference ID',
      description: 'e.g. FTP2 KP 280.365',
      type: 'string',
    }),
    defineField({ name: 'pipe', description: 'e.g. 42"', type: 'string' }),
    defineField({ name: 'duct', description: 'e.g. 6"', type: 'string' }),
    defineField({
      name: 'length',
      title: 'Length (metres)',
      type: 'number',
      validation: (r) => r.min(0),
    }),
    defineField({
      name: 'ground_conditions',
      type: 'array',
      of: [{ type: 'string' }],
      options: { list: groundConditions.map((value) => ({ title: value, value })), layout: 'grid' },
    }),
    defineField({
      name: 'ground_conditions_other',
      title: 'Other ground conditions',
      description: 'Anything not in the list above. Type a value and press Enter to add it.',
      type: 'array',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
    }),
    defineField({ name: 'summary', type: 'localized_text' }),
    defineField({
      name: 'description',
      description: 'Longer description, shown on the project’s page. The summary above is the short version for cards.',
      type: 'localized_blocks',
    }),
    defineField({
      name: 'featured',
      title: 'Featured on the home page',
      description: `Up to ${MAX_FEATURED} projects, newest year first.`,
      type: 'boolean',
      initialValue: false,
      validation: (r) =>
        r.custom(async (featured, context) => {
          if (!featured) return true;
          const id = context.document!._id.replace(/^drafts\./, '');
          const others = await context
            .getClient({ apiVersion })
            .fetch<number>(`count(*[_type == "project" && !(_id in [$id, "drafts." + $id]) && featured == true])`, {
              id,
            });
          return others >= MAX_FEATURED ? `${MAX_FEATURED} projects are already featured. Turn one off first.` : true;
        }),
    }),
    defineField({
      name: 'featured_for_country',
      title: 'Show on its country’s map marker',
      description: 'Shown in the dialog that opens from this country’s marker on the home page map. One per country.',
      type: 'boolean',
      initialValue: false,
      validation: (r) =>
        r.custom(async (value, context) => {
          const country = context.document?.country;
          const operation = (context.document?.operation as { _ref?: string } | undefined)?._ref;
          if (!value || !country) return true;
          const id = context.document!._id.replace(/^drafts\./, '');
          const others = await context.getClient({ apiVersion }).fetch<number>(
            `count(*[_type == "project" && !(_id in [$id, "drafts." + $id]) && featured_for_country == true
                && (defined($operation) && operation._ref == $operation || !defined($operation) && country == $country)])`,
            { id, country, operation: operation ?? null }
          );
          return others > 0 ? 'Another project already represents this country. Turn it off first.' : true;
        }),
    }),
  ],
  orderings: [{ title: 'Year, newest first', name: 'year', by: [{ field: 'year', direction: 'desc' }] }],
  preview: {
    select: { title: 'title.en', year: 'year', country: 'country', featured: 'featured' },
    prepare: ({ title, year, country, featured }) => ({
      title,
      subtitle: [country, year, featured ? 'Featured' : undefined].filter(Boolean).join(' · ') || undefined,
    }),
  },
});
