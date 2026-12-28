// The only place the contact form's third-party keys are read.
//
//   RESEND_API_KEY                 Resend API key
//   CONTACT_FROM_EMAIL             Sender on a domain verified in Resend, e.g. "HDDT <enquiries@hddt.co>"
//   CONTACT_TO_EMAIL               Where enquiries are delivered. Several addresses can be comma-separated.
//   NEXT_PUBLIC_HCAPTCHA_SITE_KEY  hCaptcha site key (public, shown in the browser)
//   HCAPTCHA_SECRET_KEY            hCaptcha secret (server only)

// hCaptcha's published test keys: they always pass, so the form works before real keys exist
const hcaptchaTestSiteKey = '10000000-ffff-ffff-ffff-000000000001';
const hcaptchaTestSecret = '0x0000000000000000000000000000000000000000';

export const hcaptchaSiteKey = process.env.NEXT_PUBLIC_HCAPTCHA_SITE_KEY || hcaptchaTestSiteKey;

export function getContactConfig() {
  return {
    resendApiKey: process.env.RESEND_API_KEY ?? '',
    from: process.env.CONTACT_FROM_EMAIL ?? '',
    to: (process.env.CONTACT_TO_EMAIL ?? '')
      .split(',')
      .map((address) => address.trim())
      .filter(Boolean),
    hcaptchaSecret: process.env.HCAPTCHA_SECRET_KEY || hcaptchaTestSecret,
  };
}
