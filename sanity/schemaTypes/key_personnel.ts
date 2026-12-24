import { defineField, defineType } from 'sanity';

// People shown in the Key personnel section of the About Us page
export const key_personnel = defineType({
  name: 'key_personnel',
  title: 'Key personnel',
  type: 'document',
  fields: [
    defineField({ name: 'name', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'role', type: 'localized_string', validation: (r) => r.required() }),
    defineField({ name: 'photo', type: 'image', options: { hotspot: true } }),
    defineField({ name: 'bio', type: 'localized_blocks' }),
    defineField({
      name: 'order',
      description: 'Lowest number is shown first.',
      type: 'number',
      validation: (r) => r.integer(),
    }),
  ],
  orderings: [{ title: 'Display order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: {
    select: { title: 'name', subtitle: 'role.en', media: 'photo' },
  },
});
