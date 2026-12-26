import { localized_blocks, localized_string, localized_text } from './localized';
import { career } from './career';
import { corporate_download } from './corporate_download';
import { country } from './country';
import { equipment } from './equipment';
import { key_personnel } from './key_personnel';
import { news_category } from './news_category';
import { news_post } from './news_post';
import { project } from './project';
import { site_text } from './site_text';

export const schemaTypes = [
  localized_string,
  localized_text,
  localized_blocks,
  site_text,
  country,
  project,
  // career,
  key_personnel,
  corporate_download,
  equipment,
  news_category,
  news_post,
];
