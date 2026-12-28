import type { SiteTextKey } from '@/sanity/lib/siteText';

// The enquiry types in the form's dropdown, in display order. Links elsewhere on the site pre-select one
// with `/contact-us?category=<id>`.
export const contactCategories = [
  { id: 'project', textKey: 'contact_category_project', adminLabel: 'Project enquiry' },
  { id: 'tender', textKey: 'contact_category_tender', adminLabel: 'Tender enquiry' },
  { id: 'careers', textKey: 'contact_category_careers', adminLabel: 'Careers' },
  { id: 'equipment_sales', textKey: 'contact_category_equipment_sales', adminLabel: 'Equipment sales' },
  { id: 'general', textKey: 'contact_category_general', adminLabel: 'General enquiry' },
] as const satisfies readonly { id: string; textKey: SiteTextKey; adminLabel: string }[];

export type ContactCategoryId = (typeof contactCategories)[number]['id'];

export const isContactCategory = (value: unknown): value is ContactCategoryId =>
  contactCategories.some((category) => category.id === value);

// Locale-agnostic link to the Contact Us page with a category pre-selected
export const contactPath = (category?: ContactCategoryId) =>
  category ? `/contact-us?category=${category}` : '/contact-us';

export const contactLimits = { name: 120, email: 254, phone: 40, message: 5000 } as const;
