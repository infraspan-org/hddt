import { defineField, defineType } from 'sanity';
import { countryOptions } from '../lib/countryCodes';

// Job postings shown on the home page and the Careers page
export const career = defineType({
  name: 'career',
  title: 'Career posting',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'localized_string', validation: (r) => r.required() }),
    defineField({
      name: 'country',
      description: 'Where the job is based.',
      type: 'string',
      options: { list: countryOptions },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'description', type: 'localized_text' }),
  ],
  orderings: [{ title: 'Newest first', name: 'newest', by: [{ field: '_createdAt', direction: 'desc' }] }],
  preview: {
    select: { title: 'title.en', subtitle: 'country' },
  },
});
