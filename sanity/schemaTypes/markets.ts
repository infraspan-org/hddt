import { defineField } from 'sanity';

export const markets = [
  { title: 'Australia', value: 'AU' },
  { title: 'Thailand', value: 'TH' },
  { title: 'Guyana', value: 'GY' },
];

// Content is only shown on the routes of the markets selected here
export const marketsField = defineField({
  name: 'markets',
  title: 'Show in markets',
  description:
    "Only the selected countries' sites (e.g. /en-th and /th-th for Thailand) will show this. Select all three to show everywhere.",
  type: 'array',
  of: [{ type: 'string' }],
  options: { list: markets, layout: 'grid' },
  validation: (r) => r.required().min(1).unique(),
});
