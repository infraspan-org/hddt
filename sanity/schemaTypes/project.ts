import { defineField, defineType } from 'sanity';
import { apiVersion } from '../env';
import { countryOptions } from '../lib/countryCodes';

const groundConditions = ['Rock', 'Clay', 'Sand', 'Gravel', 'Cobbles', 'Silt', 'Mixed ground'];

const MAX_HOME = 3;
const MAX_PROJECTS_PAGE = 6;
const MAX_PER_OPERATION = 6;

// A checkbox that only a limited number of projects can have on, either overall or per local operation
const limitedFlag = ({
  name,
  title,
  description,
  max,
  perOperation = false,
}: {
  name: string;
  title: string;
  description: string;
  max: number;
  perOperation?: boolean;
}) =>
  defineField({
    name,
    title,
    description,
    type: 'boolean',
    initialValue: false,
    validation: (r) =>
      r.custom(async (value, context) => {
        if (!value) return true;
        const id = context.document!._id.replace(/^drafts\./, '');
        const operation = (context.document?.operation as { _ref?: string } | undefined)?._ref;
        if (perOperation && !operation) return 'Choose a local operation first.';
        const others = await context
          .getClient({ apiVersion })
          .fetch<number>(
            `count(*[_type == "project" && !(_id in [$id, "drafts." + $id]) && ${name} == true${perOperation ? ' && operation._ref == $operation' : ''}])`,
            { id, operation: operation ?? null }
          );
        if (others < max) return true;
        return perOperation
          ? `${max} projects are already featured for this operation. Turn one off first.`
          : `${max} projects are already featured here. Turn one off first.`;
      }),
  });

export const project = defineType({
  name: 'project',
  title: 'Projects',
  type: 'document',
  fields: [
    defineField({
      name: 'crossing_id',
      title: 'Crossing / reference ID',
      description: 'e.g. FTP2 KP 280.365',
      type: 'string',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      description: 'Generated from the crossing / reference ID.',
      options: { source: 'crossing_id' },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'title', title: 'Project title', type: 'localized_string', validation: (r) => r.required() }),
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
    defineField({ name: 'pipe_duct', description: 'e.g. 42"', type: 'string' }),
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
    defineField({
      name: 'description',
      description: 'Longer description, shown on the project’s page. The summary above is the short version for cards.',
      type: 'localized_blocks',
    }),
    defineField({
      name: 'featured',
      title: 'Featured on the home page',
      description: `Up to ${MAX_HOME} projects across all countries, newest year first. The newest one is shown as the large card.`,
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
          return others >= MAX_HOME
            ? `${MAX_HOME} projects are already featured on the home page. Turn one off first.`
            : true;
        }),
    }),
    limitedFlag({
      name: 'featured_on_projects_page',
      title: 'Featured on the Projects page',
      description: `Up to ${MAX_PROJECTS_PAGE} projects across all countries, shown in the Featured projects section.`,
      max: MAX_PROJECTS_PAGE,
    }),
    limitedFlag({
      name: 'featured_on_operation_page',
      title: 'Featured on its local operation’s page',
      description: `Up to ${MAX_PER_OPERATION} per local operation. Requires a local operation above.`,
      max: MAX_PER_OPERATION,
      perOperation: true,
    }),
    defineField({
      name: 'featured_for_country',
      title: 'Show on its country’s map marker',
      description:
        'Shown in the dialog that opens from this country’s marker on the home page map. One per marker: its local operation, and its country if that country has no page.',
      type: 'boolean',
      initialValue: false,
      validation: (r) =>
        r.custom(async (value, context) => {
          const country = context.document?.country;
          const operation = (context.document?.operation as { _ref?: string } | undefined)?._ref;
          if (!value || !country) return true;
          const id = context.document!._id.replace(/^drafts\./, '');
          // The project fills its local operation's marker, and also the marker of its own country when that
          // country is only a map marker (no page). Each marker takes one project.
          const { operationTaken, countryTaken } = await context.getClient({ apiVersion }).fetch<{
            operationTaken: number;
            countryTaken: number;
          }>(
            `{
              "operationTaken": count(*[_type == "project" && !(_id in [$id, "drafts." + $id]) && featured_for_country == true
                && defined($operation) && operation._ref == $operation]),
              "countryTaken": select(
                count(*[_type == "country" && has_page == false && code == $country]) > 0 =>
                  count(*[_type == "project" && !(_id in [$id, "drafts." + $id]) && featured_for_country == true && country == $country]),
                0
              )
            }`,
            { id, country, operation: operation ?? null }
          );
          if (operationTaken > 0)
            return 'Another project already represents this local operation’s map marker. Turn it off first.';
          if (countryTaken > 0)
            return 'Another project already represents this country’s map marker. Turn it off first.';
          return true;
        }),
    }),
  ],
  orderings: [
    { title: 'Crossing / reference ID', name: 'crossing_id', by: [{ field: 'crossing_id', direction: 'asc' }] },
    { title: 'Year, newest first', name: 'year', by: [{ field: 'year', direction: 'desc' }] },
  ],
  preview: {
    select: { crossing: 'crossing_id', title: 'title.en', year: 'year', country: 'country', featured: 'featured' },
    prepare: ({ crossing, title, year, country, featured }) => ({
      title: crossing || title,
      subtitle:
        [crossing ? title : undefined, country, year, featured ? 'Featured' : undefined].filter(Boolean).join(' · ') ||
        undefined,
    }),
  },
});
