import { defineField, defineType } from 'sanity';

// Each group is a tab in the Studio. Add a group per page as pages get built.
const groups = [
  // Overrides Sanity's built-in "All fields" tab (the name is reserved by Sanity) to hide it
  { name: 'all-fields', title: 'All fields', hidden: true },
  { name: 'menu', title: 'Menu', default: true },
  { name: 'footer', title: 'Footer' },
  // Texts shared by several pages, e.g. carousel arrows and the copy link button
  { name: 'common', title: 'Common' },
  { name: 'home', title: 'Home Page' },
  { name: 'about_us', title: 'About Us Page' },
  { name: 'capabilities', title: 'Capabilities Page' },
  { name: 'projects', title: 'Projects Page' },
  { name: 'fleet', title: 'Fleet & Equipment Page' },
  // { name: 'careers', title: 'Careers page' },
  { name: 'contact_us', title: 'Contact Us Page' },
  { name: 'news', title: 'News Page' },
  { name: 'error_pages', title: 'Error Pages' },
  { name: 'seo', title: 'Search & Sharing (SEO)' },
];

const text = (name: string, title: string, group: string, description: string) =>
  defineField({ name, title, description, group, type: 'localized_string' });

// Singleton: fixed site text the client can edit. Field names are the keys used in code.
export const site_text = defineType({
  name: 'site_text',
  title: 'Site texts',
  type: 'document',
  groups,
  fields: [
    text(
      'nav_home',
      'Home',
      'menu',
      "Used for the breadcrumbs' first link and as the logo link's accessible name. Not shown in the menu."
    ),
    text(
      'nav_about_us',
      'Menu: About Us',
      'menu',
      'Menu dropdown. Also used for the About Us page name in breadcrumbs and the footer.'
    ),
    text(
      'nav_about_us_overview',
      'Menu: About Us (first item)',
      'menu',
      'First item in the About Us dropdown, which goes to the About Us page.'
    ),
    text('nav_key_personnel', 'Menu: Key personnel', 'menu', 'Item in the About Us dropdown.'),
    text('nav_corporate_downloads', 'Menu: Corporate downloads', 'menu', 'Item in the About Us dropdown.'),
    text('nav_capabilities', 'Menu: Capabilities', 'menu', 'Menu link that goes to the Capabilities page.'),
    text('nav_projects', 'Menu: Projects', 'menu', 'Menu dropdown that lists the projects pages.'),
    text('nav_projects_featured', 'Menu: Featured projects', 'menu', 'Item in the Projects dropdown.'),
    text('nav_projects_all', 'Menu: All projects', 'menu', 'Item in the Projects dropdown.'),
    text('nav_fleet', 'Menu: Fleet and Equipment', 'menu', 'Menu dropdown for the Fleet and Equipment page.'),
    text('nav_fleet_our_fleet', 'Menu: Our fleet', 'menu', 'Item in the Fleet and Equipment dropdown.'),
    text('nav_fleet_equipment_sales', 'Menu: Equipment sales', 'menu', 'Item in the Fleet and Equipment dropdown.'),
    text('nav_careers', 'Menu: Careers', 'menu', 'Menu link that goes to the Careers page.'),
    text('nav_news', 'Menu: News', 'menu', 'Menu link that goes to the News page.'),
    text('nav_locations', 'Menu: Locations', 'menu', 'Menu dropdown that lists the countries.'),
    text('nav_contact_us', 'Menu: Contact Us', 'menu', 'Menu link that goes to the Contact Us page.'),
    text(
      'nav_menu',
      'Menu button',
      'menu',
      'Button that opens the full-screen menu. Shown next to its icon from tablet size up, and read by screen readers.'
    ),
    text(
      'nav_main_label',
      'Main menu label',
      'menu',
      'Screen reader name of the list of page links in the open menu, e.g. "Main". Not visible on screen.'
    ),
    text(
      'nav_settings',
      'Settings button',
      'menu',
      'Screen reader label for the settings button that opens the settings menu. Not visible on screen.'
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
      'nav_settings_system',
      'Settings: System',
      'menu',
      'Theme option in the settings menu that follows the device’s light/dark setting.'
    ),
    text('nav_settings_language', 'Settings: Language', 'menu', 'Heading of the language choice in the settings menu.'),
    text('footer_brand_text', 'Brand text', 'footer', 'Large text at the top left of the footer. Shown in uppercase.'),
    text('footer_company_name', 'Company name', 'footer', 'Name shown after the © year at the bottom of the footer.'),
    text('footer_explore_heading', 'Explore heading', 'footer', 'Heading above the page links in the footer.'),
    text(
      'footer_nav_label',
      'Footer links label',
      'footer',
      'Screen reader name of the link columns in the footer, e.g. "Footer". Not visible on screen.'
    ),
    text(
      'footer_operations_heading',
      'International operations heading',
      'footer',
      'Heading above the country links in the footer.'
    ),
    text(
      'footer_staff_heading',
      'Staff heading',
      'footer',
      'Heading above the staff links in the footer, e.g. "For staff".'
    ),
    text(
      'footer_staff_studio_link',
      'Studio link',
      'footer',
      'Footer link that opens this content studio for content editors, e.g. "Edit website content".'
    ),
    ...(
      [
        ['footer_facebook_url', 'Facebook link'],
        ['footer_linkedin_url', 'LinkedIn link'],
        ['footer_x_url', 'X (Twitter) link'],
      ] as const
    ).map(([name, title]) =>
      defineField({
        name,
        title,
        description: `Full page address, e.g. https://… Shown as an icon under the brand text in the footer. Same for every language. Leave empty to hide the icon.`,
        group: 'footer',
        type: 'url',
      })
    ),
    text('hero_heading', 'Hero: Heading', 'home', 'Large heading of the hero section.'),
    text('hero_subheading', 'Hero: Subheading', 'home', 'Short line below the heading.'),
    text(
      'hero_projects_button',
      'Hero: Primary button',
      'home',
      'Highlighted hero button that scrolls down to the Projects section.'
    ),
    text(
      'hero_primary_button',
      'Hero: Secondary button',
      'home',
      'Ghost hero button that navigates to the contact us page.'
    ),
    defineField({
      name: 'hero_video',
      title: 'Hero: Video',
      description:
        'Optional. When set, this muted looping video replaces the hero image. Upload it here and it is stored and streamed by Mux. Keep it calm and free of text, since the heading sits over it on mobile.',
      group: 'home',
      type: 'mux.video',
    }),
    defineField({
      name: 'hero_image',
      title: 'Hero: Image',
      description:
        'Wide banner (about 21:9) above the heading on desktop, and a full-screen background with a dark mask on mobile. It is cropped to fill, so keep the subject centred.',
      group: 'home',
      type: 'image',
      options: { hotspot: true },
    }),
    text('about_heading', 'About us: Heading', 'home', 'Heading of the About Us section.'),
    text('about_description', 'About us: Description', 'home', 'Short text under the About Us heading.'),
    text('about_button', 'About us: Button', 'home', 'Button in the About Us section that goes to the About Us page.'),
    defineField({
      name: 'about_image',
      title: 'About us: Image',
      description:
        'Image at the top of the About Us card. It is cropped to fill its space, so keep the subject centred.',
      group: 'home',
      type: 'image',
      options: { hotspot: true },
    }),
    text('capabilities_heading', 'Capabilities: Heading', 'capabilities', 'Large title of the Capabilities page.'),
    text(
      'capabilities_empty',
      'Capabilities: Empty text',
      'capabilities',
      'Shown on the Capabilities page and home section when no capabilities have been added, e.g. "Capabilities coming soon."'
    ),
    text('home_capabilities_heading', 'Capabilities: Home heading', 'home', 'Heading of the Capabilities section.'),
    text(
      'home_capabilities_button',
      'Capabilities: Home button',
      'home',
      'Link in the Capabilities section that goes to the Capabilities page.'
    ),
    text('home_fleet_heading', 'Fleet: Heading', 'home', 'Heading of the Fleet and Equipment section.'),
    text(
      'home_fleet_button',
      'Fleet: Button',
      'home',
      'Link in the Fleet and Equipment section that goes to the Fleet and Equipment page.'
    ),
    defineField({
      name: 'about_story',
      title: 'About Us: Timeline',
      description:
        'Each item has a title, an image and the text shown after it. The title appears over the image as you scroll.',
      group: 'about_us',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'about_tab',
          fields: [
            defineField({ name: 'title', type: 'localized_string', validation: (r) => r.required() }),
            defineField({
              name: 'image',
              description:
                'Optional. Shown full screen behind the title, so use a large landscape image and keep the subject centred.',
              type: 'image',
              options: { hotspot: true },
            }),
            defineField({ name: 'content', type: 'localized_blocks' }),
          ],
          preview: { select: { title: 'title.en', media: 'image' } },
        },
      ],
    }),
    defineField({
      name: 'about_capabilities',
      title: 'Capabilities: Cards',
      description:
        'Up to three capabilities in order. Shown as image cards on the home page and as a scrolling story on the Capabilities page.',
      group: 'capabilities',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'about_capability',
          fields: [
            defineField({ name: 'title', type: 'localized_string', validation: (r) => r.required() }),
            defineField({
              name: 'image',
              description:
                'Shown at the top of the home page card and full screen behind the title on the Capabilities page. Use a large landscape image and keep the subject centred.',
              type: 'image',
              options: { hotspot: true },
            }),
            defineField({
              name: 'content',
              title: 'Details',
              description: 'Text shown on the Capabilities page. The home page card shows only the start of it.',
              type: 'localized_blocks',
            }),
          ],
          preview: { select: { title: 'title.en', media: 'image' } },
        },
      ],
      validation: (r) => r.max(3),
    }),
    text('home_projects_heading', 'Projects: Heading', 'home', 'Heading of the Projects section.'),
    text('home_projects_button', 'Projects: Button', 'home', 'Button in the Projects section.'),
    text('home_locations_heading', 'Locations: Heading', 'home', 'Heading of the Locations section.'),
    text(
      'home_locations_map_label',
      'Locations: Map description',
      'home',
      'Read aloud by screen readers to describe the world map.'
    ),
    text(
      'home_locations_legend_operations',
      'Locations map legend: Operations',
      'home',
      'Explains the red markers on the world map.'
    ),
    text(
      'home_locations_legend_projects',
      'Locations map legend: Projects only',
      'home',
      'Explains the gray markers on the world map.'
    ),
    text(
      'home_locations_visit',
      'Locations dialog: Location button',
      'home',
      'Button to the country’s location page. {country} is replaced with the country name, e.g. “Go to {country}”.'
    ),
    text(
      'home_locations_project_label',
      'Locations dialog: Featured project label',
      'home',
      'Small label on the country’s featured project card, e.g. “Featured project”. The whole card opens the project.'
    ),
    text(
      'home_locations_close',
      'Locations dialog: Dismiss button',
      'home',
      'Closes the details panel, e.g. “Dismiss”.'
    ),
    text('home_news_heading', 'News: Heading', 'home', 'Heading of the News section.'),
    text('home_news_button', 'News: Button', 'home', 'Button in the News section.'),
    text('home_contact_us_heading', 'Contact Us: Heading', 'home', 'Heading of the Contact Us section.'),
    text('home_contact_us_text', 'Contact Us: Text', 'home', 'Paragraph under the Contact Us heading.'),
    text('home_contact_us_button', 'Contact Us: Button', 'home', 'Button in the Contact Us section.'),
    text('stats_crossings_label', 'Numbers: Crossings', 'home', 'Text under the number of completed crossings.'),
    text('stats_length_label', 'Numbers: Length', 'home', 'Text under the total length.'),
    text('stats_length_unit', 'Numbers: Length unit', 'home', 'Unit shown next to the total length, e.g. “m”.'),
    text('stats_countries_label', 'Numbers: Countries', 'home', 'Text under the number of countries with projects.'),
    text('stats_locations_label', 'Numbers: Locations', 'home', 'Text under the number of HDDT locations.'),
    text(
      'home_careers_card_heading',
      'Careers: Heading',
      'home',
      'Bold heading on the Careers card. Also the link to this section.'
    ),
    text('home_careers_card_subtext', 'Careers: Card subtext', 'home', 'Smaller line under the card text.'),
    defineField({
      name: 'home_careers_image',
      title: 'Careers: Card image',
      description: 'Background of the Careers card. Text sits over it, so a calm image works best.',
      group: 'home',
      type: 'image',
      options: { hotspot: true },
    }),
    text(
      'home_careers_button',
      'Careers: Button',
      'home',
      'Button in the Careers section that goes to the Careers page.'
    ),
    text('projects_heading', 'Heading', 'projects', 'Large title at the top of the Projects page.'),
    text('projects_featured_heading', 'Featured projects heading', 'projects', 'Heading above the featured projects.'),
    text(
      'projects_featured_empty',
      'Featured projects: Empty text',
      'projects',
      'Shown when no project is featured on the Projects page, e.g. "No featured projects yet."'
    ),
    text(
      'projects_back_to_all',
      'Back to all projects link',
      'projects',
      'Link at the bottom of a project page that goes back to the Projects page, e.g. "Back to all projects".'
    ),
    text('projects_all_heading', 'All projects heading', 'projects', 'Heading above the list of every project.'),
    text(
      'projects_experience_register_download',
      'Experience register: Download button',
      'projects',
      'Button next to the search box that downloads the Corporate download marked as the experience register. Hidden when none is marked.'
    ),
    text(
      'projects_card_link',
      'Card link',
      'projects',
      'Link at the bottom of each project card (home page, Projects page and country pages), e.g. "View project". Also the screen reader label of the link button in each row of the projects table.'
    ),
    text(
      'projects_label_crossing_id',
      'Label: Crossing / reference ID',
      'projects',
      'Detail label on each project page and column heading of the projects table.'
    ),
    text('projects_label_title', 'Label: Title', 'projects', 'Column heading of the projects table.'),
    text(
      'projects_label_year',
      'Label: Year',
      'projects',
      'Detail label on each project page and column heading of the projects table.'
    ),
    text(
      'projects_label_country',
      'Label: Country',
      'projects',
      'Country filter label and detail label on each project page.'
    ),
    text(
      'projects_label_pipe_duct',
      'Label: Pipe',
      'projects',
      'Detail label on each project page and column heading of the projects table.'
    ),
    text(
      'projects_label_length',
      'Label: Length',
      'projects',
      'Detail label on each project page and column heading of the projects table. Values are in metres.'
    ),
    text(
      'projects_label_ground_conditions',
      'Label: Ground conditions',
      'projects',
      'Ground conditions filter label, column heading of the projects table and detail label on each project page.'
    ),
    text(
      'projects_table_actions',
      'Table: Actions column',
      'projects',
      'Screen reader name of the last column of the projects table, which holds the link to each project. Not visible on screen.'
    ),
    text(
      'projects_table_caption',
      'Table: Caption',
      'projects',
      'Optional note shown under the projects table, e.g. "Lengths are in metres." Hidden when empty.'
    ),
    text(
      'projects_table_pagination',
      'Table: Pagination label',
      'projects',
      'Screen reader label of the page buttons under the projects table, e.g. "Pages".'
    ),
    text(
      'projects_table_page',
      'Table: Page button label',
      'projects',
      'Screen reader label of each page button. {page} is replaced by the page number, e.g. "Page {page}".'
    ),
    text(
      'projects_table_range',
      'Table: Rows shown',
      'projects',
      'Shown next to the page buttons. {start}, {end} and {count} are replaced by numbers, e.g. "{start}–{end} of {count}".'
    ),
    text('projects_empty', 'No projects text', 'projects', 'Shown when there are no projects yet.'),
    text(
      'projects_filter_search',
      'Filter: Search label',
      'projects',
      'Screen reader label of the search box above the table.'
    ),
    text(
      'projects_filter_search_placeholder',
      'Filter: Search placeholder',
      'projects',
      'Hint inside the search box, e.g. "Title, description or reference ID".'
    ),
    text(
      'projects_filter_button',
      'Filter: Filters button',
      'projects',
      'Button next to the search box that opens the filters dialog. Also the dialog’s title, e.g. "Filters".'
    ),
    text(
      'projects_filter_save',
      'Filter: Save button',
      'projects',
      'Button in the filters dialog that applies the chosen filters, e.g. "Save".'
    ),
    text(
      'projects_filter_min_length',
      'Filter: Minimum length',
      'projects',
      'Label of the minimum length (metres) box.'
    ),
    text(
      'projects_filter_all',
      'Filter: Any option',
      'projects',
      'Option that removes the country filter, e.g. "All countries".'
    ),
    text(
      'projects_filter_ground_placeholder',
      'Filter: Ground conditions hint',
      'projects',
      'Hint in the ground conditions box.'
    ),
    text(
      'projects_filter_reset',
      'Filter: Reset button',
      'projects',
      'Button in the filters dialog that clears all filters.'
    ),
    text(
      'projects_no_match',
      'Filter: No match text',
      'projects',
      'Shown in the table when no project matches the search or filters.'
    ),
    text(
      'projects_filter_min_length_placeholder',
      'Filter: Minimum length hint',
      'projects',
      'Hint inside the minimum length box, e.g. "0".'
    ),
    text(
      'projects_filter_ground_selected',
      'Filter: Ground conditions selected',
      'projects',
      'Hint in the ground conditions box once options are picked. {count} is replaced by how many, e.g. "{count} selected".'
    ),
    text(
      'projects_filter_ground_open',
      'Filter: Ground conditions open button',
      'projects',
      'Screen reader label of the arrow that opens the ground conditions list, e.g. "Show options".'
    ),
    text(
      'projects_filter_ground_clear',
      'Filter: Ground conditions clear button',
      'projects',
      'Screen reader label of the button that clears every picked ground condition, e.g. "Clear ground conditions".'
    ),
    text(
      'projects_filter_ground_remove',
      'Filter: Remove ground condition',
      'projects',
      'Screen reader label of the × on each picked ground condition. {item} is replaced by its name, e.g. "Remove {item}".'
    ),
    text(
      'projects_filter_ground_no_results',
      'Filter: Ground conditions no results',
      'projects',
      'Shown in the ground conditions list when nothing matches the typed text, e.g. "No matches".'
    ),
    text(
      'projects_filter_ground_results',
      'Filter: Ground conditions results count',
      'projects',
      'Announced to screen readers while typing in the ground conditions box. {count} is replaced by the number of options, e.g. "{count} options".'
    ),
    text('fleet_heading', 'Heading', 'fleet', 'Large title at the top of the Fleet and Equipment page.'),
    text(
      'fleet_enquire_button',
      'Inquire now button',
      'fleet',
      'Button in the bar that appears when equipment is selected in Equipment sales. Goes to the Contact Us page.'
    ),
    text(
      'fleet_card_select',
      'Card: Select button',
      'fleet',
      'Button on each Equipment sales card that adds it to the enquiry, e.g. "Select".'
    ),
    text(
      'fleet_card_selected',
      'Card: Selected button',
      'fleet',
      'The same button once the card is selected. Pressing it again removes it, e.g. "Selected".'
    ),
    text(
      'fleet_selected',
      'Selected count',
      'fleet',
      'Shown in the bar when equipment is selected. {count} is replaced with the number, e.g. "{count} selected".'
    ),
    text('fleet_our_fleet_heading', 'Our fleet: Heading', 'fleet', 'Heading of the Our fleet section.'),
    text('fleet_our_fleet_description', 'Our fleet: Text', 'fleet', 'Text under the Our fleet heading.'),
    text(
      'fleet_our_fleet_empty',
      'Our fleet: Empty text',
      'fleet',
      'Shown in Our fleet (and the home Fleet section) when no machines have a photo yet, e.g. "Our fleet is coming soon."'
    ),
    text(
      'fleet_sales_empty',
      'Equipment sales: Empty text',
      'fleet',
      'Shown in Equipment sales when nothing is for sale, e.g. "No equipment for sale right now."'
    ),
    text(
      'fleet_equipment_sales_heading',
      'Equipment sales: Heading',
      'fleet',
      'Heading of the Equipment sales section.'
    ),
    text(
      'fleet_equipment_sales_description',
      'Equipment sales: Text',
      'fleet',
      'Text under the Equipment sales heading.'
    ),
    // text('careers_heading', 'Heading', 'careers', 'Large title at the top of the Careers page.'),
    // text('careers_empty', 'No openings text', 'careers', 'Shown when there are no career postings.'),
    text('about_key_personnel_heading', 'Key personnel: Heading', 'about_us', 'Heading of the Key personnel section.'),
    text('about_key_personnel_description', 'Key personnel: Text', 'about_us', 'Text under the Key personnel heading.'),
    text(
      'about_key_personnel_empty',
      'Key personnel: Empty text',
      'about_us',
      'Shown when no people have been added yet, e.g. "Our team will be introduced soon."'
    ),
    text(
      'about_downloads_heading',
      'Corporate downloads: Heading',
      'about_us',
      'Heading of the Corporate downloads section.'
    ),
    text(
      'about_downloads_description',
      'Corporate downloads: Text',
      'about_us',
      'Text under the Corporate downloads heading.'
    ),
    text(
      'about_downloads_empty',
      'Corporate downloads: Empty text',
      'about_us',
      'Shown when there are no files to download yet, e.g. "No documents available yet."'
    ),
    text('contact_us_heading', 'Heading', 'contact_us', 'Large title at the top of the Contact Us page.'),
    ...(
      [
        ['contact_form_heading', 'Form: Heading', 'Heading above the enquiry form, e.g. "Send us an enquiry".'],
        [
          'contact_form_description',
          'Form: Text',
          'Text under the form heading, e.g. "Tell us about your project or tender and where it is. We reply as soon as we can."',
        ],
        ['contact_category_project', 'Category: Project enquiry', 'Option in the form’s category dropdown.'],
        ['contact_category_tender', 'Category: Tender enquiry', 'Option in the form’s category dropdown.'],
        [
          'contact_category_careers',
          'Category: Careers',
          'Option in the form’s category dropdown. Selected automatically when a visitor comes from a Careers link.',
        ],
        [
          'contact_category_equipment_sales',
          'Category: Equipment sales',
          'Option in the form’s category dropdown. Selected automatically when a visitor comes from the Equipment sales table.',
        ],
        ['contact_category_general', 'Category: General enquiry', 'Option in the form’s category dropdown.'],
        ['contact_label_category', 'Label: Category', 'Label of the category dropdown. Also used in the emails.'],
        ['contact_label_name', 'Label: Name', 'Label of the name field. Also used in the emails.'],
        ['contact_label_email', 'Label: Email', 'Label of the email field. Also used in the emails.'],
        ['contact_label_phone', 'Label: Phone', 'Label of the phone field. Also used in the emails.'],
        [
          'contact_label_country',
          'Label: Country',
          'Label of the country dropdown: the country the project is in. Also used in the emails.',
        ],
        [
          'contact_label_equipment',
          'Label: Equipment',
          'Label of the equipment tick list, shown when the category is Equipment sales. Also used in the emails.',
        ],
        ['contact_label_message', 'Label: Message', 'Label of the message box. Also used in the emails.'],
        ['contact_attachments_label', 'Attachments: Label', 'Label of the optional file upload, e.g. "Attachments".'],
        [
          'contact_attachments_dropzone',
          'Attachments: Drop area',
          'Text in the file upload area, e.g. "Drag files here or click to browse".',
        ],
        [
          'contact_attachments_hint',
          'Attachments: Limits',
          'Smaller text under it, e.g. "Up to 5 files, 4 MB in total. PDF, Word, Excel, CSV, images, DWG/DXF, KML/KMZ or ZIP."',
        ],
        [
          'contact_attachments_error',
          'Attachments: Error',
          'Shown when a file is refused, e.g. "Some files weren’t added. Check their type and that the total is under 4 MB."',
        ],
        [
          'contact_attachments_remove',
          'Attachments: Remove button',
          'Read aloud by screen readers. {file} is replaced with the file name, e.g. "Remove {file}".',
        ],
        [
          'contact_placeholder_category',
          'Placeholder: Category',
          'Shown in the category dropdown before a choice, e.g. "Select a category".',
        ],
        [
          'contact_placeholder_country',
          'Placeholder: Country',
          'Shown in the country dropdown before a choice, e.g. "Select a country".',
        ],
        ['contact_submit', 'Send button', 'Button that submits the form, e.g. "Send enquiry".'],
        [
          'contact_error_required',
          'Error: Required field',
          'Shown under an empty required field, e.g. "This field is required".',
        ],
        [
          'contact_error_email',
          'Error: Invalid email',
          'Shown under an email address that isn’t valid, e.g. "Enter a valid email address".',
        ],
        [
          'contact_error_equipment',
          'Error: No equipment chosen',
          'Shown under the equipment list when Equipment sales is selected and nothing is ticked, e.g. "Select at least one item".',
        ],
        [
          'contact_error_captcha',
          'Error: Captcha',
          'Shown when the form is sent without ticking the captcha, e.g. "Please confirm you are human".',
        ],
        [
          'contact_toast_success_title',
          'Message sent: Title',
          'Title of the green message after the form is sent, e.g. "Enquiry sent".',
        ],
        [
          'contact_toast_success_description',
          'Message sent: Text',
          'Text of the green message, e.g. "Thank you. We’ve emailed you a copy and will reply soon."',
        ],
        [
          'contact_toast_error_title',
          'Send failed: Title',
          'Title of the red message if sending fails, e.g. "Couldn’t send your enquiry".',
        ],
        [
          'contact_toast_error_description',
          'Send failed: Text',
          'Text of the red message, e.g. "Something went wrong. Please try again in a moment."',
        ],
        [
          'contact_toast_captcha_error',
          'Captcha failed: Text',
          'Text of the red message when the captcha check fails, e.g. "The captcha check failed. Please try again."',
        ],
        ['contact_regions_heading', 'Regional contacts: Heading', 'Heading of the Regional contacts section.'],
        [
          'contact_regions_description',
          'Regional contacts: Text',
          'Text under the Regional contacts heading. Contact details are added on each Country in the Studio.',
        ],
        [
          'contact_regions_empty',
          'Regional contacts: Empty text',
          'Shown when no country has contact details yet, e.g. "Regional contacts will be listed soon."',
        ],
        [
          'contact_hours_heading',
          'Operating hours heading',
          'Title of the collapsible operating hours on each regional contact card, e.g. "Operating hours".',
        ],
        ['contact_hours_closed', 'Operating hours: Closed', 'Shown for a day with no hours entered, e.g. "Closed".'],
        [
          'contact_email_subject',
          'Receipt email: Subject',
          'Subject of the copy emailed to the visitor. {company} is replaced by the company name, e.g. "We received your enquiry – {company}".',
        ],
        [
          'contact_email_heading',
          'Receipt email: Heading',
          'Heading of the copy emailed to the visitor, e.g. "Thank you for contacting us".',
        ],
        [
          'contact_email_body',
          'Receipt email: Text',
          'Paragraph of the copy emailed to the visitor. {name} is replaced by their name, {company} by the company name.',
        ],
        [
          'contact_email_summary_heading',
          'Receipt email: Summary heading',
          'Heading above what the visitor sent, e.g. "Your enquiry".',
        ],
        [
          'contact_email_footer',
          'Receipt email: Footer',
          'Small print at the bottom of the copy emailed to the visitor. {company} is replaced by the company name.',
        ],
      ] as const
    ).map(([name, title, description]) =>
      defineField({
        name,
        title,
        description,
        group: 'contact_us',
        type: 'localized_string',
      })
    ),
    text(
      'news_back_to_all',
      'Back to all news link',
      'news',
      'Link at the bottom of a news article that goes back to the News page, e.g. "Back to all news".'
    ),
    text('news_heading', 'Heading', 'news', 'Large title at the top of the News page.'),
    text('news_filter_label', 'Category filter label', 'news', 'Label shown above the category dropdown.'),
    text('news_filter_all', 'Category filter: All', 'news', 'Dropdown option that shows every category.'),
    text('news_card_link', 'Card link', 'news', 'Link at the bottom of each article card, e.g. "Read more".'),
    text(
      'news_empty',
      'No news text',
      'news',
      'Shown instead of the articles when the selected category has none, e.g. "No news found."'
    ),
    text(
      'common_previous',
      'Previous button',
      'common',
      'Screen reader label of every left arrow: card carousels and image galleries, e.g. "Previous". Not visible on screen.'
    ),
    text(
      'common_next',
      'Next button',
      'common',
      'Screen reader label of every right arrow: card carousels and image galleries, e.g. "Next". Not visible on screen.'
    ),
    text(
      'common_close',
      'Close button',
      'common',
      'Screen reader label of the button that closes the full screen image viewer, e.g. "Close".'
    ),
    text(
      'common_gallery_label',
      'Gallery label',
      'common',
      'Screen reader name of the image gallery on news articles and project pages, e.g. "Photo gallery". Not visible on screen.'
    ),
    text(
      'common_copy_link',
      'Copy link button',
      'common',
      'Button on news articles and project pages that copies the page link, e.g. "Copy link".'
    ),
    text(
      'common_copy_link_success',
      'Link copied message',
      'common',
      'Green message shown after the link is copied, e.g. "Link copied successfully".'
    ),
    text(
      'common_copy_link_error',
      'Copy failed message',
      'common',
      'Message shown if the browser doesn\'t allow copying, e.g. "Couldn\'t copy the link".'
    ),
    text(
      'common_loading',
      'Loading text',
      'common',
      'Screen reader text while more items load at the end of the News and Projects lists, e.g. "Loading".'
    ),
    text(
      'common_list_end',
      'End of list text',
      'common',
      'Shown after the last item of the News and Projects lists, e.g. "You\'ve reached the end."'
    ),
    text(
      'common_back_to_top',
      'Back to top button',
      'common',
      'Button after the end of list text that scrolls to the top, e.g. "Up".'
    ),
    text(
      'error_404_title',
      'Page not found: Heading',
      'error_pages',
      'Big heading under the "404" badge, e.g. "This page could not be found".'
    ),
    text('error_home_button', 'Home button', 'error_pages', 'Button on the 404 page that goes to the home page.'),
    text(
      'meta_site_name',
      'Site name',
      'seo',
      'Added to the end of every page title in the browser tab and Google results, e.g. "Projects | HDDT International". Leave empty to use "HDDT International".'
    ),
    text(
      'meta_default_description',
      'Default description',
      'seo',
      'Short summary shown under the title in Google results, for pages without their own description (e.g. a news post without an excerpt). Aim for 150–160 characters.'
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
        `Title in the browser tab and Google results; the site name is added after it. Keep it under about 50 characters. ${emptyTitle}`
      ),
      text(
        `meta_${page}_description`,
        `${title}: Description`,
        'seo',
        'Short summary shown under the title in Google results and when the page is shared. Aim for 150–160 characters. Leave empty to use the default description.'
      ),
    ]),
  ],
  preview: { prepare: () => ({ title: 'Site texts' }) },
});
