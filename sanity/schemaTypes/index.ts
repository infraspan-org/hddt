import { localized_blocks, localized_string, localized_text, market_localized_string } from './localized';
import { about_page } from './about_page';
import { news_post } from './news_post';
import { project } from './project';
import { site_text } from './site_text';

export const schemaTypes = [
  localized_string,
  market_localized_string,
  localized_text,
  localized_blocks,
  site_text,
  about_page,
  project,
  news_post,
];
