'use server';

import { Resend } from 'resend';
import { countryCodes, countryName } from '@/sanity/lib/countryCodes';
import { localize } from '@/sanity/lib/localize';
import { getEquipment } from '@/sanity/lib/queries';
import { getSiteText, t } from '@/sanity/lib/siteText';
import { fill } from '@/lib/template';
import {
  attachmentLimits,
  contactCategories,
  contactLimits,
  isAllowedAttachment,
  isContactCategory,
} from './categories';
import { getContactConfig } from './config';
import { adminEmail, customerEmail, type EnquiryDetails } from './email-templates';

export type ContactInput = {
  category: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  equipment: string[];
  message: string;
  // Optional files for HDDT, see attachmentLimits
  attachments?: File[];
  captchaToken: string;
  lang: string;
};

export type ContactResult = { ok: true } | { ok: false; error: 'invalid' | 'captcha' | 'send' };

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function verifyCaptcha(token: string, secret: string) {
  try {
    const response = await fetch('https://api.hcaptcha.com/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret, response: token }),
    });
    const result = (await response.json()) as { success?: boolean };
    return result.success === true;
  } catch (error) {
    console.error('hCaptcha verification failed', error);
    return false;
  }
}

export async function submitContact(input: ContactInput): Promise<ContactResult> {
  const details: EnquiryDetails = {
    category: String(input.category ?? ''),
    name: String(input.name ?? '').trim(),
    email: String(input.email ?? '').trim(),
    phone: String(input.phone ?? '').trim(),
    country: String(input.country ?? ''),
    equipment: '',
    message: String(input.message ?? '').trim(),
  };

  const valid =
    isContactCategory(details.category) &&
    countryCodes.includes(details.country) &&
    details.name &&
    details.name.length <= contactLimits.name &&
    emailPattern.test(details.email) &&
    details.email.length <= contactLimits.email &&
    details.phone.length <= contactLimits.phone &&
    details.message &&
    details.message.length <= contactLimits.message;
  if (!valid) return { ok: false, error: 'invalid' };

  const files = Array.isArray(input.attachments) ? input.attachments : [];
  const validFiles =
    files.length <= attachmentLimits.maxFiles &&
    files.every((file) => file instanceof File && isAllowedAttachment(file.name)) &&
    files.reduce((total, file) => total + file.size, 0) <= attachmentLimits.maxTotalBytes;
  if (!validFiles) return { ok: false, error: 'invalid' };

  // Only equipment for sale counts, and only for an equipment sales enquiry. Unknown ids are ignored.
  const chosen = new Set(Array.isArray(input.equipment) ? input.equipment.map(String) : []);
  const salesEnquiry = details.category === 'equipment_sales';
  const available = salesEnquiry ? (await getEquipment()).filter((item) => item.for_sale) : [];
  const forSale = available.filter((item) => chosen.has(item._id));
  // The form asks for at least one item whenever there is equipment to choose from
  if (salesEnquiry && available.length > 0 && forSale.length === 0) return { ok: false, error: 'invalid' };
  const equipmentNames = (locale: string) => forSale.map((item) => localize(item.name, locale)).join(', ');

  const config = getContactConfig();
  if (!input.captchaToken || !(await verifyCaptcha(input.captchaToken, config.hcaptchaSecret))) {
    return { ok: false, error: 'captcha' };
  }

  if (!config.resendApiKey || !config.from || config.to.length === 0) {
    console.error('Contact form is missing RESEND_API_KEY, CONTACT_FROM_EMAIL or CONTACT_TO_EMAIL');
    return { ok: false, error: 'send' };
  }

  const { lang } = input;
  const siteText = await getSiteText();
  const category = contactCategories.find((item) => item.id === details.category)!;
  const resend = new Resend(config.resendApiKey);

  const admin = adminEmail(
    { ...details, country: countryName(details.country, 'en'), equipment: equipmentNames('en') },
    category.adminLabel
  );
  const { error } = await resend.emails.send({
    from: config.from,
    to: config.to,
    replyTo: details.email,
    ...admin,
    attachments: await Promise.all(
      files.map(async (file) => ({ filename: file.name, content: Buffer.from(await file.arrayBuffer()) }))
    ),
  });
  if (error) {
    console.error('Failed to send the enquiry email', error);
    return { ok: false, error: 'send' };
  }

  // The enquiry is already delivered, so a failed receipt doesn't fail the submission
  const company = t(siteText, 'footer_company_name', lang);
  const customer = customerEmail(
    { ...details, country: countryName(details.country, lang), equipment: equipmentNames(lang) },
    t(siteText, category.textKey, lang),
    {
      subject: fill(t(siteText, 'contact_email_subject', lang), { company }),
      heading: t(siteText, 'contact_email_heading', lang),
      body: fill(t(siteText, 'contact_email_body', lang), { name: details.name, company }),
      summaryHeading: t(siteText, 'contact_email_summary_heading', lang),
      footer: fill(t(siteText, 'contact_email_footer', lang), { company }),
      labels: {
        category: t(siteText, 'contact_label_category', lang),
        name: t(siteText, 'contact_label_name', lang),
        email: t(siteText, 'contact_label_email', lang),
        phone: t(siteText, 'contact_label_phone', lang),
        country: t(siteText, 'contact_label_country', lang),
        equipment: t(siteText, 'contact_label_equipment', lang),
        message: t(siteText, 'contact_label_message', lang),
      },
    }
  );
  const receipt = await resend.emails.send({
    from: config.from,
    to: details.email,
    replyTo: config.to,
    ...customer,
  });
  if (receipt.error) console.error('Failed to send the enquiry receipt', receipt.error);

  return { ok: true };
}
