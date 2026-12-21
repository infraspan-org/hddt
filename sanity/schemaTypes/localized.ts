import { defineField, defineType } from 'sanity';
import { languages } from '../env';
import { markets } from './markets';

export const localized_string = defineType({
  name: 'localized_string',
  title: 'Localized string',
  type: 'object',
  fields: languages.map((l) => defineField({ name: l.id, title: l.title, type: 'string' })),
});

// Same as localized_string, plus optional per-country wording that replaces the default for that country's sites
export const market_localized_string = defineType({
  name: 'market_localized_string',
  title: 'Localized string (per country)',
  type: 'object',
  fields: [
    ...languages.map((l) => defineField({ name: l.id, title: `${l.title} (default)`, type: 'string' })),
    defineField({
      name: 'market_overrides',
      title: 'Different text for a country',
      description: 'Optional. Anything filled in here is used on that country’s sites instead of the default above.',
      type: 'object',
      options: { collapsible: true, collapsed: true },
      fields: markets.map((m) =>
        defineField({
          name: m.value,
          title: m.title,
          type: 'localized_string',
          options: { collapsible: true, collapsed: true },
        })
      ),
    }),
  ],
});

export const localized_text = defineType({
  name: 'localized_text',
  title: 'Localized text',
  type: 'object',
  fields: languages.map((l) => defineField({ name: l.id, title: l.title, type: 'text', rows: 4 })),
});

export const localized_blocks = defineType({
  name: 'localized_blocks',
  title: 'Localized rich text',
  type: 'object',
  fields: languages.map((l) =>
    defineField({
      name: l.id,
      title: l.title,
      type: 'array',
      of: [{ type: 'block' }, { type: 'image', options: { hotspot: true } }],
    })
  ),
});
