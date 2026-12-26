import { defineField, defineType } from 'sanity';

// Files listed in the Corporate downloads section of the About Us page
export const corporate_download = defineType({
  name: 'corporate_download',
  title: 'Corporate Downloads',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'localized_string', validation: (r) => r.required() }),
    defineField({
      name: 'description',
      description: 'Optional short line shown under the title, e.g. "PDF, 2 MB".',
      type: 'localized_string',
    }),
    defineField({ name: 'file', type: 'file', validation: (r) => r.required() }),
    defineField({
      name: 'order',
      description: 'Lowest number is shown first.',
      type: 'number',
      validation: (r) => r.integer(),
    }),
  ],
  orderings: [{ title: 'Display order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'title.en', subtitle: 'description.en' } },
});
