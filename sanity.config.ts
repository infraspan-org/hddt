import { visionTool } from '@sanity/vision';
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
              .title('Site text (menus & labels)')
              .id('uiStrings')
              .child(S.document().schemaType('uiStrings').documentId('uiStrings')),
            S.divider(),
            ...S.documentTypeListItems().filter((i) => i.getId() !== 'uiStrings'),
          ]),
    }),
    visionTool({ defaultApiVersion: apiVersion }),
  ],
});
