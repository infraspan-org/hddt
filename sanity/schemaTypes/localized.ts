import { defineField, defineType } from 'sanity';
import { languages } from '../env';

export const localized_string = defineType({
  name: 'localized_string',
  title: 'Localized string',
  type: 'object',
  fields: languages.map((l) => defineField({ name: l.id, title: l.title, type: 'string' })),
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
