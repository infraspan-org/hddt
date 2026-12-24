import { defineField, defineType } from 'sanity';

// Machines listed on the Fleet and Equipment page, and the home page Fleet section
export const equipment = defineType({
  name: 'equipment',
  title: 'Equipment',
  type: 'document',
  fields: [
    defineField({ name: 'name', type: 'localized_string', validation: (r) => r.required() }),
    defineField({
      name: 'image',
      description: 'Shown at the top of the card. It is cropped to a 4:3 shape, so keep the subject centred.',
      type: 'image',
      options: { hotspot: true },
    }),
    defineField({ name: 'description', type: 'localized_text' }),
    defineField({ name: 'model', type: 'string', description: 'e.g. "DR-450". Shown in the Equipment sales table.' }),
    defineField({ name: 'year', type: 'number', validation: (r) => r.integer().min(1950).max(2100) }),
    defineField({
      name: 'price',
      description: 'Shown in the Equipment sales table as typed, e.g. "AUD 250,000" or "POA".',
      type: 'string',
    }),
    defineField({
      name: 'specs',
      title: 'Key specifications',
      description: 'Short label and value pairs, e.g. "Thrust" and "200 t".',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'equipment_spec',
          fields: [
            defineField({ name: 'label', type: 'localized_string', validation: (r) => r.required() }),
            defineField({ name: 'value', type: 'string', validation: (r) => r.required() }),
          ],
          preview: { select: { title: 'label.en', subtitle: 'value' } },
        },
      ],
    }),
    defineField({
      name: 'for_sale',
      title: 'For sale',
      description: 'On: listed under Equipment sales. Off: listed under Our fleet.',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'featured',
      description: 'Show on the home page (the first three are used).',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'order',
      description: 'Lowest number is shown first.',
      type: 'number',
      validation: (r) => r.integer(),
    }),
  ],
  orderings: [{ title: 'Display order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'name.en', subtitle: 'description.en', media: 'image' } },
});
