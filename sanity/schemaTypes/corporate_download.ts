import { defineField, defineType } from 'sanity';
import { apiVersion } from '../env';

// Files listed in the Corporate downloads section of the About Us page. One can also be the
// experience register, offered as a download on the Projects page.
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
    defineField({
      name: 'experience_register',
      title: 'Experience register',
      description:
        'Also offer this file as a download button in the Experience register section of the Projects page. Only one document can be the experience register.',
      type: 'boolean',
      initialValue: false,
      validation: (r) =>
        r.custom(async (value, context) => {
          if (!value) return true;
          const id = context.document!._id.replace(/^drafts\./, '');
          const others = await context
            .getClient({ apiVersion })
            .fetch<number>(
              `count(*[_type == "corporate_download" && !(_id in [$id, "drafts." + $id]) && experience_register == true])`,
              { id }
            );
          return others > 0 ? 'Another document is already the experience register. Turn it off there first.' : true;
        }),
    }),
  ],
  orderings: [{ title: 'Display order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: {
    select: { title: 'title.en', description: 'description.en', register: 'experience_register' },
    prepare: ({ title, description, register }) => ({
      title,
      subtitle: [register ? 'Experience register' : undefined, description].filter(Boolean).join(' · ') || undefined,
    }),
  },
});
