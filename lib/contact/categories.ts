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

// Optional files sent with an enquiry, attached to the email to HDDT. The total is capped by Vercel, which
// rejects request bodies over 4.5 MB (the rest is room for the form fields).
export const attachmentLimits = { maxFiles: 5, maxTotalBytes: 4 * 1024 * 1024 } as const;

// Documents, spreadsheets, photos, drawings and map routes. Checked by extension too, since browsers often
// don't know the type of CAD and map files.
export const attachmentTypes: Record<string, string[]> = {
  'application/pdf': ['.pdf'],
  'application/msword': ['.doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'application/vnd.ms-excel': ['.xls'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
  'text/csv': ['.csv'],
  'text/plain': ['.txt'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'image/heic': ['.heic'],
  'application/acad': ['.dwg'],
  'image/vnd.dxf': ['.dxf'],
  'application/vnd.google-earth.kml+xml': ['.kml'],
  'application/vnd.google-earth.kmz': ['.kmz'],
  'application/zip': ['.zip'],
};

const attachmentExtensions = new Set(Object.values(attachmentTypes).flat());

export const isAllowedAttachment = (fileName: string) =>
  attachmentExtensions.has(fileName.slice(fileName.lastIndexOf('.')).toLowerCase());
