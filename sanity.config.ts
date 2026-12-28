import { visionTool } from '@sanity/vision';
import { muxInput } from 'sanity-plugin-mux-input';
import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { apiVersion, dataset, projectId } from './sanity/env';
import { schemaTypes } from './sanity/schemaTypes';

export default defineConfig({
  name: 'default',
  title: 'HDDT',
  basePath: '/studio',
  projectId,
  dataset,
  schema: { types: schemaTypes },
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Content')
          .items([
            S.listItem()
              .title('Site Texts')
              .id('site_text')
              .child(S.document().schemaType('site_text').documentId('site_text')),
            S.divider(),
            ...S.documentTypeListItems().filter((i) => i.getId() !== 'site_text'),
          ]),
    }),
    muxInput(),
    visionTool({ defaultApiVersion: apiVersion }),
  ],
});
