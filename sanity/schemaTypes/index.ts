import { localized_blocks, localized_string, localized_text, market_localized_string } from './localized';
import { news_post } from './news_post';
import { project } from './project';
import { site_text } from './site_text';

export const schemaTypes = [
  localized_string,
  market_localized_string,
  localized_text,
  localized_blocks,
  site_text,
  project,
  news_post,
];
