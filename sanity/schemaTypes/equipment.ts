import { defineField, defineType } from 'sanity';

// Machines listed on the Fleet and Equipment page, and in the home page Fleet marquee (every item with an image)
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
    defineField({
      name: 'for_sale',
      title: 'For sale',
      description: 'On: listed under Equipment sales. Off: listed under Our fleet.',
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
