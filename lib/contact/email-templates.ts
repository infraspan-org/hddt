import { SITE_ORIGIN } from '@/lib/routes';
import { brand } from '@/theme/colors';

// Email clients need an absolute, publicly reachable URL for images
const LOGO_URL = `${SITE_ORIGIN}/logo.png`;

export type EnquiryDetails = {
  category: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  equipment: string;
  message: string;
};

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const multiline = (value: string) => escapeHtml(value).replace(/\r?\n/g, '<br>');

// Email clients ignore most CSS, so everything is inline and table based
function layout({
  preview,
  heading,
  body,
  footer,
}: {
  preview: string;
  heading: string;
  body: string;
  footer: string;
}) {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#f3f4f6;font-family:Arial,Helvetica,sans-serif;color:#1f2937;">
    <span style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preview)}</span>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6;padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:12px;overflow:hidden;">
            <tr>
              <td style="background:#ffffff;padding:20px 28px;border-top:6px solid ${brand[600]};border-bottom:1px solid #e5e7eb;">
                <img src="${LOGO_URL}" alt="HDDT" height="48" style="display:block;height:48px;width:auto;border:0;">
              </td>
            </tr>
            <tr>
              <td style="padding:28px;">
                <h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:${brand[800]};">${escapeHtml(heading)}</h1>
                ${body}
              </td>
            </tr>
            <tr>
              <td style="padding:16px 28px;background:${brand[950]};color:${brand[100]};font-size:12px;">${escapeHtml(footer)}</td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

type Row = [label: string, value: string];

// The last row is the message, which keeps its line breaks
function detailsTable(rows: Row[]) {
  const cells = rows
    .filter(([, value]) => value)
    .map(
      ([label, value], index, all) => `<tr>
        <td valign="top" style="padding:8px 12px 8px 0;font-size:13px;color:#6b7280;white-space:nowrap;">${escapeHtml(label)}</td>
        <td valign="top" style="padding:8px 0;font-size:14px;color:#111827;">${index === all.length - 1 ? multiline(value) : escapeHtml(value)}</td>
      </tr>`
    )
    .join('');
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-top:1px solid #e5e7eb;">${cells}</table>`;
}

const rowsOf = (
  details: EnquiryDetails,
  categoryLabel: string,
  labels: Record<keyof EnquiryDetails, string>
): Row[] => [
  [labels.category, categoryLabel],
  [labels.name, details.name],
  [labels.email, details.email],
  [labels.phone, details.phone],
  [labels.country, details.country],
  [labels.equipment, details.equipment],
  [labels.message, details.message],
];

const plainText = (heading: string, rows: Row[]) =>
  [heading, '', ...rows.filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`)].join('\n');

// Sent to the HDDT team. Internal, so it's always in English. Replying goes to the visitor (set as reply-to).
export function adminEmail(details: EnquiryDetails, categoryLabel: string) {
  const rows = rowsOf(details, categoryLabel, {
    category: 'Category',
    name: 'Name',
    email: 'Email',
    phone: 'Phone',
    country: 'Country',
    equipment: 'Equipment',
    message: 'Message',
  });
  const html = layout({
    preview: `${details.name} sent an enquiry from the website.`,
    heading: 'New website enquiry',
    body: `<p style="margin:0 0 20px;font-size:14px;line-height:1.6;">Reply to this email to answer ${escapeHtml(details.name)} directly.</p>
      ${detailsTable(rows)}`,
    footer: 'Sent from the Contact Us form on the HDDT website.',
  });
  return {
    subject: `[${categoryLabel}] New enquiry from ${details.name}`,
    html,
    text: plainText('New website enquiry', rows),
  };
}

export type CustomerEmailTexts = {
  subject: string;
  heading: string;
  body: string;
  summaryHeading: string;
  footer: string;
  labels: Record<keyof EnquiryDetails, string>;
};

// Sent to the visitor as a receipt, in the language of the page they used. Texts come from Site texts.
export function customerEmail(details: EnquiryDetails, categoryLabel: string, texts: CustomerEmailTexts) {
  const rows = rowsOf(details, categoryLabel, texts.labels);
  const html = layout({
    preview: texts.heading,
    heading: texts.heading,
    body: `<p style="margin:0 0 24px;font-size:15px;line-height:1.6;">${multiline(texts.body)}</p>
      <p style="margin:0 0 8px;font-size:13px;font-weight:bold;text-transform:uppercase;letter-spacing:0.5px;color:${brand[600]};">${escapeHtml(texts.summaryHeading)}</p>
      ${detailsTable(rows)}`,
    footer: texts.footer,
  });
  return {
    subject: texts.subject,
    html,
    text: [texts.heading, '', texts.body, '', plainText(texts.summaryHeading, rows)].join('\n'),
  };
}
