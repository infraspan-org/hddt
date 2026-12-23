import { defineField, defineType } from 'sanity';
import { markets } from './markets';

// Each group is a tab in the Studio. Add a group per page as pages get built.
const groups = [
  // Overrides Sanity's built-in "All fields" tab (the name is reserved by Sanity) to hide it
  { name: 'all-fields', title: 'All fields', hidden: true },
  { name: 'menu', title: 'Menu (all pages)', default: true },
  { name: 'footer', title: 'Footer (all pages)' },
  { name: 'location_bar', title: 'Location bar (all pages)' },
  { name: 'home', title: 'Home page' },
  { name: 'projects', title: 'Projects page' },
  { name: 'contact_us', title: 'Contact Us page' },
  { name: 'news', title: 'News page' },
  { name: 'seo', title: 'Search & sharing (SEO)' },
];

const text = (name: string, title: string, group: string, description: string, perMarket = false) =>
  defineField({
    name,
    title,
    description: perMarket ? `${description} Can be different per country.` : description,
    group,
    type: perMarket ? 'market_localized_string' : 'localized_string',
  });

// Singleton: fixed site text the client can edit. Field names are the keys used in code.
export const site_text = defineType({
  name: 'site_text',
  title: 'Site text',
  type: 'document',
  groups,
  fields: [
    text('nav_home', 'Menu: Home', 'menu', 'Menu link that goes to the home page. Shown on every page.'),
    text('nav_about_us', 'Menu: About Us', 'menu', 'Menu link that goes to the About Us page.'),
    text('nav_projects', 'Menu: Projects', 'menu', 'Menu link that goes to the Projects page.'),
    text('nav_news', 'Menu: News', 'menu', 'Menu link that goes to the News page.'),
    text(
      'nav_locations',
      'Menu: Locations',
      'menu',
      'Menu dropdown that lists the country sites (Australia, Thailand, Guyana).'
    ),
    text('nav_contact_us', 'Menu: Contact Us', 'menu', 'Highlighted menu button that goes to the Contact Us page.'),
    text(
      'nav_menu',
      'Menu button (mobile)',
      'menu',
      'Text on the button that opens the menu on small screens (shown beside the menu icon).'
    ),
    text(
      'nav_settings',
      'Settings button',
      'menu',
      'Screen reader label for the globe button that opens the settings menu. Not visible on screen.'
    ),
    text(
      'nav_settings_theme',
      'Settings: Theme',
      'menu',
      'Heading of the light/dark mode choice in the settings menu.'
    ),
    text('nav_settings_light', 'Settings: Light', 'menu', 'Light mode option in the settings menu.'),
    text('nav_settings_dark', 'Settings: Dark', 'menu', 'Dark mode option in the settings menu.'),
    text(
      'nav_settings_language',
      'Settings: Language',
      'menu',
      'Heading of the language choice in the settings menu. Only shown on the Thailand sites.'
    ),
    text(
      'footer_brand_text',
      'Brand text',
      'footer',
      'Large text at the top left of the footer. Shown in uppercase.',
      true
    ),
    text(
      'footer_company_name',
      'Company name',
      'footer',
      'Name shown after the © year at the bottom of the footer.',
      true
    ),
    text('footer_explore_heading', 'Explore heading', 'footer', 'Heading above the page links in the footer.'),
    text(
      'footer_operations_heading',
      'International operations heading',
      'footer',
      'Heading above the country links in the footer.'
    ),
    text(
      'footer_australia',
      'Link: Australia',
      'footer',
      'Link to the Australia site, in the footer and the Locations menu.'
    ),
    text(
      'footer_thailand',
      'Link: Thailand',
      'footer',
      'Link to the Thailand site, in the footer and the Locations menu.'
    ),
    text('footer_guyana', 'Link: Guyana', 'footer', 'Link to the Guyana site, in the footer and the Locations menu.'),
    text(
      'location_bar_current_site',
      'Current site message',
      'location_bar',
      'Shown when we could not detect the visitor’s location. Use {site} for the name of the site they are on, e.g. "You are currently on the {site} website."'
    ),
    text(
      'location_bar_detected',
      'Different country message',
      'location_bar',
      'Shown when the visitor is in a different country to the site they are on. Use {site} for the current site and {country} for the country they are in, e.g. "You are currently on the {site} website, but we noticed you are in {country}."'
    ),
    text(
      'location_bar_proceed',
      'Proceed button',
      'location_bar',
      'Button that takes the visitor to their country’s site. Use {country} for the country name, e.g. "Proceed to {country}".'
    ),
    text('location_bar_go', 'Go button', 'location_bar', 'Button next to the country dropdown.'),
    text(
      'location_bar_select_label',
      'Country dropdown label',
      'location_bar',
      'Screen reader label for the country dropdown. Not visible on screen.'
    ),
    text(
      'location_bar_dismiss',
      'Dismiss button',
      'location_bar',
      'Text of the button that closes the bar, e.g. "Dismiss".'
    ),
    text('hero_bullet', 'Hero: Bullet link', 'home', 'Small uppercase link above the hero heading.'),
    text('hero_heading', 'Hero: Heading', 'home', 'Large heading of the hero section.', true),
    text(
      'hero_primary_button',
      'Hero: Primary button',
      'home',
      'Highlighted hero button that goes to the Contact Us page.'
    ),
    text('hero_secondary_button', 'Hero: Secondary button', 'home', 'Hero button that goes to the Projects page.'),
    defineField({
      name: 'hero_image',
      title: 'Hero: Image',
      description: 'Image beside the hero heading. It is cropped to fill its space, so keep the subject centred.',
      group: 'home',
      type: 'image',
      options: { hotspot: true },
    }),
    defineField({
      name: 'hero_country_logos',
      title: 'Hero: Country logos',
      description:
        'Optional logo per country, shown at the bottom right corner of the hero image on that country’s sites. Shown at 150 × 150 pixels, so use a square image.',
      group: 'home',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'country_logo',
          fields: [
            defineField({
              name: 'market',
              type: 'string',
              options: { list: markets, layout: 'radio' },
              validation: (r) => r.required(),
            }),
            defineField({ name: 'logo', type: 'image', validation: (r) => r.required() }),
          ],
          preview: { select: { title: 'market', media: 'logo' } },
        },
      ],
      validation: (r) =>
        r.custom((logos?: { market?: string }[]) => {
          const used = (logos ?? []).map((l) => l.market);
          return new Set(used).size === used.length ? true : 'Add only one logo per country.';
        }),
    }),
    text(
      'hero_image_alt',
      'Hero: Image description',
      'home',
      'Describes the hero image for screen readers. Not visible on screen.'
    ),
    text('about_bullet', 'About us: Bullet link', 'home', 'Small uppercase link above the About Us heading.', true),
    text('about_heading', 'About us: Heading', 'home', 'Heading of the About Us section.', true),
    text('about_description', 'About us: Description', 'home', 'Short text under the About Us heading.', true),
    text(
      'about_button',
      'About us: Button',
      'home',
      'Button in the About Us section that goes to the About Us page.',
      true
    ),
    text(
      'capabilities_bullet',
      'Capabilities: Bullet link',
      'home',
      'Small uppercase link above the heading. Also used on the About Us page.',
      true
    ),
    text(
      'capabilities_heading',
      'Capabilities: Heading',
      'home',
      'Heading of the Capabilities section. Also used on the About Us page.',
      true
    ),
    text(
      'capabilities_link',
      'Capabilities: Card link',
      'home',
      'Link at the bottom of each capability card. It goes to that capability on the About Us page. The capabilities themselves are set per country in About Us page.'
    ),
    text('specialties_bullet', 'Specialties: Bullet link', 'home', 'Small uppercase link above the heading.'),
    text('specialties_heading', 'Specialties: Heading', 'home', 'Heading of the Specialties section.'),
    defineField({
      name: 'specialties_image',
      title: 'Specialties: Image',
      description: 'Large image beside the specialties. It is cropped to fill its space, so keep the subject centred.',
      group: 'home',
      type: 'image',
      options: { hotspot: true },
    }),
    ...[1, 2, 3].map((n) => text(`specialty_${n}_title`, `Specialty ${n}: Title`, 'home', 'Title on the card.')),
    text('home_projects_bullet', 'Projects: Bullet link', 'home', 'Small uppercase link above the heading.'),
    text('home_projects_heading', 'Projects: Heading', 'home', 'Heading of the Projects section.'),
    text('home_projects_button', 'Projects: Button', 'home', 'Button in the Projects section.'),
    text(
      'home_projects_card_link',
      'Projects: Card link',
      'home',
      'Link at the bottom of each featured project. It goes to that project’s page.'
    ),
    text('home_locations_bullet', 'Locations: Bullet link', 'home', 'Small uppercase link above the heading.'),
    text('home_locations_heading', 'Locations: Heading', 'home', 'Heading of the Locations section.'),
    text(
      'home_locations_map_label',
      'Locations: Map description',
      'home',
      'Read aloud by screen readers to describe the world map.'
    ),
    text(
      'home_locations_region',
      'Locations: Card label',
      'home',
      'Word after the number on each location card, e.g. “Region” in “1 / Region”.'
    ),
    text(
      'home_locations_you_are_here',
      'Locations: “You are here” tooltip',
      'home',
      'Tooltip shown on the map marker of the country the visitor is on.'
    ),
    text('home_news_bullet', 'News: Bullet link', 'home', 'Small uppercase link above the heading.'),
    text('home_news_heading', 'News: Heading', 'home', 'Heading of the News section.'),
    text('home_news_button', 'News: Button', 'home', 'Button in the News section.'),
    text('home_contact_us_bullet', 'Contact Us: Bullet link', 'home', 'Small uppercase link above the heading.'),
    text('home_contact_us_heading', 'Contact Us: Heading', 'home', 'Heading of the Contact Us section.'),
    text('home_contact_us_button', 'Contact Us: Button', 'home', 'Button in the Contact Us section.'),
    text('projects_heading', 'Heading', 'projects', 'Large title at the top of the Projects page.'),
    text('contact_us_heading', 'Heading', 'contact_us', 'Large title at the top of the Contact Us page.'),
    text('news_heading', 'Heading', 'news', 'Large title at the top of the News page.'),
    text(
      'news_page_heading',
      'Heading with country',
      'news',
      'Large title at the top of the News page. Use {country} for the country name, e.g. "News in {country}".'
    ),
    text('news_filter_label', 'Category filter label', 'news', 'Label shown above the category dropdown.'),
    text('news_filter_all', 'Category filter: All', 'news', 'Dropdown option that shows every category.'),
    text('news_category_hdd_crossings', 'Category: HDD Crossings', 'news', 'Name of the category.'),
    text('news_category_hddt_social', 'Category: HDDT Social', 'news', 'Name of the category.'),
    text(
      'news_go_australia',
      'Link: Australia news',
      'news',
      'Link to the Australia News page, e.g. "Go to Australia News".'
    ),
    text(
      'news_go_thailand',
      'Link: Thailand news',
      'news',
      'Link to the Thailand News page, e.g. "Go to Thailand News".'
    ),
    text('news_go_guyana', 'Link: Guyana news', 'news', 'Link to the Guyana News page, e.g. "Go to Guyana News".'),
    text(
      'news_showing_count',
      'Showing count',
      'news',
      'Text above the articles. Use {n} for the number shown and {total} for all articles, e.g. "Showing {n} of {total} articles."'
    ),
    text('news_card_link', 'Card link', 'news', 'Link at the bottom of each article card, e.g. "Read more".'),
    text('news_show_more', 'Show more button', 'news', 'Button under the articles that shows the rest of them.'),
    text(
      'news_empty',
      'No news text',
      'news',
      'Shown instead of the articles when this country, or the selected category, has none, e.g. "No news found."'
    ),
    text(
      'news_back_link',
      'Article: Back link',
      'news',
      'Link at the bottom of each article that goes back to the News page, e.g. "Back to all news".'
    ),
    text(
      'news_gallery_label',
      'Article: Gallery label',
      'news',
      'Screen reader name of the image gallery on each article, e.g. "Photo gallery". Not visible on screen.'
    ),
    text(
      'news_gallery_previous',
      'Article: Gallery previous button',
      'news',
      'Screen reader label for the left arrow of the gallery, e.g. "Previous image". Not visible on screen.'
    ),
    text(
      'news_gallery_next',
      'Article: Gallery next button',
      'news',
      'Screen reader label for the right arrow of the gallery, e.g. "Next image". Not visible on screen.'
    ),
    text(
      'news_leave_title',
      'Leaving dialog: Title',
      'news',
      'Title of the box shown before going to another country\'s news, e.g. "You\'re leaving this site".'
    ),
    text(
      'news_leave_description',
      'Leaving dialog: Message',
      'news',
      'Message in that box. Write {country} where the other country\'s name goes, e.g. "You\'ll be taken to the HDDT {country} website to read its news."'
    ),
    text('news_leave_cancel', 'Leaving dialog: Cancel button', 'news', 'Button that closes the box, e.g. "Stay here".'),
    text(
      'news_leave_confirm',
      'Leaving dialog: Continue button',
      'news',
      'Button that goes to the other country\'s news, e.g. "Continue".'
    ),
    text(
      'news_copy_link',
      'Article: Copy link button',
      'news',
      'Button that copies the article\'s link, e.g. "Copy link".'
    ),
    text(
      'news_copy_link_success',
      'Article: Link copied message',
      'news',
      'Green message shown after the link is copied, e.g. "Link copied successfully".'
    ),
    text(
      'news_copy_link_error',
      'Article: Copy failed message',
      'news',
      'Message shown if the browser doesn\'t allow copying, e.g. "Couldn\'t copy the link".'
    ),
    text(
      'meta_site_name',
      'Site name',
      'seo',
      'Added to the end of every page title in the browser tab and Google results, e.g. "Projects | HDDT International". Leave empty to use "HDDT International".',
      true
    ),
    text(
      'meta_default_description',
      'Default description',
      'seo',
      'Short summary shown under the title in Google results, for pages without their own description (e.g. a news post without an excerpt). Aim for 150–160 characters.',
      true
    ),
    defineField({
      name: 'share_image',
      title: 'Default share image',
      description:
        'Shown when a page is shared on Facebook, LINE, LinkedIn, etc., unless the page has its own image (projects and news posts use their main image). Best at 1200 × 630 pixels. Leave empty to use the hero image.',
      group: 'seo',
      type: 'image',
    }),
    ...(
      [
        ['home', 'Home page', 'Leave empty to show just the site name.'],
        ['about_us', 'About Us page', 'Leave empty to use the page heading.'],
        ['projects', 'Projects page', 'Leave empty to use the page heading.'],
        ['news', 'News page', 'Leave empty to use the page heading.'],
        ['contact_us', 'Contact Us page', 'Leave empty to use the page heading.'],
      ] as const
    ).flatMap(([page, title, emptyTitle]) => [
      text(
        `meta_${page}_title`,
        `${title}: Title`,
        'seo',
        `Title in the browser tab and Google results; the site name is added after it. Keep it under about 50 characters. ${emptyTitle}`,
        true
      ),
      text(
        `meta_${page}_description`,
        `${title}: Description`,
        'seo',
        'Short summary shown under the title in Google results and when the page is shared. Aim for 150–160 characters. Leave empty to use the default description.',
        true
      ),
    ]),
  ],
  preview: { prepare: () => ({ title: 'Site text' }) },
});
