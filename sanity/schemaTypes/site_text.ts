import { defineField, defineType } from 'sanity';

// Each group is a tab in the Studio. Add a group per page as pages get built.
const groups = [
  // Overrides Sanity's built-in "All fields" tab (the name is reserved by Sanity) to hide it
  { name: 'all-fields', title: 'All fields', hidden: true },
  { name: 'menu', title: 'Menu (all pages)', default: true },
  { name: 'footer', title: 'Footer (all pages)' },
  { name: 'projects', title: 'Projects page' },
  { name: 'contact_us', title: 'Contact Us page' },
  { name: 'gallery', title: 'Gallery page' },
  { name: 'news', title: 'News page' },
];

const text = (name: string, title: string, group: string, description: string) =>
  defineField({ name, title, description, group, type: 'localized_string' });

// Singleton: fixed site text the client can edit. Field names are the keys used in code.
export const site_text = defineType({
  name: 'site_text',
  title: 'Site text',
  type: 'document',
  groups,
  fields: [
    text('nav_home', 'Menu: Home', 'menu', 'Top menu link that goes to the home page. Shown on every page.'),
    text('nav_projects', 'Menu: Projects', 'menu', 'Top menu link that goes to the Projects page.'),
    text('nav_contact_us', 'Menu: Contact Us', 'menu', 'Top menu link that goes to the Contact Us page.'),
    text('nav_gallery', 'Menu: Gallery', 'menu', 'Top menu link that goes to the Gallery page.'),
    text('nav_news', 'Menu: News', 'menu', 'Top menu link that goes to the News page.'),
    text('footer_company_name', 'Company name', 'footer', 'Name shown after the © year at the bottom of the footer.'),
    text('footer_explore_heading', 'Explore heading', 'footer', 'Heading above the page links in the footer.'),
    text(
      'footer_operations_heading',
      'International operations heading',
      'footer',
      'Heading above the country links in the footer.'
    ),
    text('footer_australia', 'Link: Australia', 'footer', 'Footer link that goes to the Australia site.'),
    text('footer_thailand', 'Link: Thailand', 'footer', 'Footer link that goes to the Thailand site.'),
    text('footer_guyana', 'Link: Guyana', 'footer', 'Footer link that goes to the Guyana site.'),
    text('projects_heading', 'Heading', 'projects', 'Large title at the top of the Projects page.'),
    text('contact_us_heading', 'Heading', 'contact_us', 'Large title at the top of the Contact Us page.'),
    text('gallery_heading', 'Heading', 'gallery', 'Large title at the top of the Gallery page.'),
    text('news_heading', 'Heading', 'news', 'Large title at the top of the News page.'),
  ],
  preview: { prepare: () => ({ title: 'Site text' }) },
});
