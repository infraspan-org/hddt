import { defineField, defineType } from 'sanity';
import { countryOptions } from '../lib/countryCodes';

const weekdays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;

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
      description:
        'Used in the page address, e.g. "australia" gives /en/locations/australia. Only needed for countries with a page.',
      type: 'slug',
      options: { source: 'name.en' },
      hidden: ({ document }) => document?.has_page === false,
      validation: (r) =>
        r.custom((value, context) => (context.document?.has_page === false || value?.current ? true : 'Required')),
    }),
    defineField({
      name: 'code',
      title: 'Country',
      description:
        'The country’s ISO code. Used by the “All projects” link in the map dialog, which opens the Projects page filtered to this country. For a country that only has a marker on the map, it also finds that country’s project.',
      type: 'string',
      options: { list: countryOptions },
    }),
    defineField({
      name: 'has_page',
      title: 'HDDT operates here',
      description:
        'On: the country gets a location page, a menu entry and a footer link. Off: it only has a marker on the map, which shows its featured project.',
      type: 'boolean',
      initialValue: false,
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
      type: 'boolean',
      hidden: true,
    }),
    defineField({
      name: 'map_label_dx',
      title: 'Map label: sideways offset (%)',
      description:
        'How far the name sits from the marker, sideways. Negative moves it left, positive right. A line is drawn from the marker to the name when it is moved away. Leave both offsets empty for the name just below the marker.',
      type: 'number',
      validation: (r) => r.min(-50).max(50),
    }),
    defineField({
      name: 'map_label_dy',
      title: 'Map label: vertical offset (%)',
      description: 'Negative moves the name above the marker, positive below it.',
      type: 'number',
      validation: (r) => r.min(-50).max(50),
    }),
    defineField({ name: 'image', type: 'image', options: { hotspot: true } }),
    defineField({ name: 'summary', type: 'localized_text' }),
    defineField({ name: 'content', title: 'Details', type: 'localized_blocks' }),
    defineField({
      name: 'contact_address',
      title: 'Contact: Address',
      description:
        'Office address shown in the Regional contacts on the Contact Us page. Visitors open it in Google Maps.',
      type: 'text',
      rows: 3,
    }),
    defineField({
      name: 'contact_email',
      title: 'Contact: Email address',
      type: 'string',
      validation: (r) => r.regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, { name: 'email' }).error('Enter a valid email address'),
    }),
    defineField({
      name: 'contact_people',
      title: 'Contact: Notable people',
      description: 'People visitors can call in this country. Shown in this order.',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'contact_person',
          fields: [
            defineField({ name: 'name', type: 'string', validation: (r) => r.required() }),
            defineField({ name: 'photo', type: 'image', options: { hotspot: true } }),
            defineField({ name: 'position', type: 'localized_string' }),
            defineField({ name: 'nationality', type: 'string', description: 'Use the flag emoji.' }),
            defineField({
              name: 'phone',
              description: 'With the country code, e.g. +61 400 000 000. Visitors tap it to call.',
              type: 'string',
            }),
          ],
          preview: { select: { title: 'name', subtitle: 'position.en' } },
        },
      ],
    }),
    defineField({
      name: 'contact_hours',
      title: 'Contact: Operating hours',
      description: 'Type anything for each day, e.g. "8:00 am – 5:00 pm" or "Closed". Days left empty show as closed.',
      type: 'object',
      options: { collapsible: true, collapsed: true },
      fields: weekdays.map((day) =>
        defineField({ name: day, title: day[0].toUpperCase() + day.slice(1), type: 'string' })
      ),
    }),
  ],
  orderings: [{ title: 'Order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'name.en', media: 'image' } },
});
