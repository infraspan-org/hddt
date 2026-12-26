import { defineField, defineType } from 'sanity';
import { countryOptions } from '../lib/countryCodes';

// Every country we operate in. Adding one here adds it to the Locations menu, the footer, the home page map
// and gives it a /locations/<slug> page. Projects pick one country.
export const country = defineType({
  name: 'country',
  title: 'Countries',
  type: 'document',
  fields: [
    defineField({ name: 'name', type: 'localized_string', validation: (r) => r.required() }),
    defineField({
      name: 'slug',
      description: 'Used in the page address, e.g. "australia" gives /en/locations/australia.',
      type: 'slug',
      options: { source: 'name.en' },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'code',
      title: 'Country',
      description: 'Used to find this country’s project for its map marker.',
      type: 'string',
      options: { list: countryOptions },
      hidden: ({ document }) => document?.has_page !== false,
    }),
    defineField({
      name: 'has_page',
      title: 'HDDT operates here',
      description:
        'On: the country gets a location page, a menu entry and a footer link. Off: it only has a marker on the map, which shows its featured project.',
      type: 'boolean',
      initialValue: true,
    }),
    defineField({
      name: 'order',
      description: 'Countries are listed from the lowest number to the highest.',
      type: 'number',
      initialValue: 10,
    }),
    defineField({
      name: 'map_x',
      title: 'Map marker: distance from the left (%)',
      description: 'Where the marker sits on the world map on the home page. 0 is the far left, 100 the far right.',
      type: 'number',
      validation: (r) => r.min(0).max(100),
    }),
    defineField({
      name: 'map_y',
      title: 'Map marker: distance from the top (%)',
      description: '0 is the top of the map, 100 the bottom.',
      type: 'number',
      validation: (r) => r.min(0).max(100),
    }),
    defineField({
      name: 'map_label_above',
      title: 'Show the name above the marker',
      description: 'Turn on if the name would otherwise overlap something below the marker.',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({ name: 'image', type: 'image', options: { hotspot: true } }),
    defineField({ name: 'summary', type: 'localized_text' }),
    defineField({ name: 'content', title: 'Details', type: 'localized_blocks' }),
  ],
  orderings: [{ title: 'Order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'name.en', media: 'image' } },
});
