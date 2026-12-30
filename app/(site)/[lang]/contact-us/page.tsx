import { Skeleton, SkeletonText, Stack, Text } from '@chakra-ui/react';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LuMapPin } from 'react-icons/lu';
import { type Crumb, PageHeader, PageHeaderSkeleton } from '@/components/layout/page-header';
import { ContactForm, ContactFormSkeleton, type ContactFormLabels } from '@/components/contact/contact-form';
import {
  RegionalContacts,
  RegionalContactsSkeleton,
  type RegionalContactCard,
} from '@/components/contact/regional-contacts';
import { ListEmptyState } from '@/components/ui/list-empty-state';
import { Section } from '@/components/ui/section';
import { SectionHeading } from '@/components/ui/section-heading';
import { contactCategories } from '@/lib/contact/categories';
import { fixedPageMetadata } from '@/lib/metadata';
import { countryCodes, countryName } from '@/sanity/lib/countryCodes';
import { localize } from '@/sanity/lib/localize';
import { getEquipment, getRegionalContacts, weekdays, type RegionalContact } from '@/sanity/lib/queries';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';

export async function generateMetadata({ params }: PageProps<'/[lang]/contact-us'>): Promise<Metadata> {
  const { lang } = await params;
  return fixedPageMetadata(lang, 'contact_us', '/contact-us', 'contact_us_heading');
}

type Params = Pick<PageProps<'/[lang]/contact-us'>, 'params'>;

const crumbs: Crumb[] = [{ textKey: 'nav_home', href: '/' }, { textKey: 'nav_contact_us' }];
const headingHeight = { base: '9', lg: '10', xl: '12' };
const headingSize = { base: '2xl', lg: '4xl' };

function formLabels(siteText: SiteText, lang: string): ContactFormLabels {
  return {
    category: t(siteText, 'contact_label_category', lang),
    categoryPlaceholder: t(siteText, 'contact_placeholder_category', lang),
    equipment: t(siteText, 'contact_label_equipment', lang),
    name: t(siteText, 'contact_label_name', lang),
    email: t(siteText, 'contact_label_email', lang),
    phone: t(siteText, 'contact_label_phone', lang),
    country: t(siteText, 'contact_label_country', lang),
    countryPlaceholder: t(siteText, 'contact_placeholder_country', lang),
    message: t(siteText, 'contact_label_message', lang),
    attachments: t(siteText, 'contact_attachments_label', lang),
    attachmentsDropzone: t(siteText, 'contact_attachments_dropzone', lang),
    attachmentsHint: t(siteText, 'contact_attachments_hint', lang),
    attachmentsError: t(siteText, 'contact_attachments_error', lang),
    attachmentsRemove: t(siteText, 'contact_attachments_remove', lang),
    submit: t(siteText, 'contact_submit', lang),
    required: t(siteText, 'contact_error_required', lang),
    equipmentRequired: t(siteText, 'contact_error_equipment', lang),
    invalidEmail: t(siteText, 'contact_error_email', lang),
    captchaRequired: t(siteText, 'contact_error_captcha', lang),
    successTitle: t(siteText, 'contact_toast_success_title', lang),
    successDescription: t(siteText, 'contact_toast_success_description', lang),
    errorTitle: t(siteText, 'contact_toast_error_title', lang),
    errorDescription: t(siteText, 'contact_toast_error_description', lang),
    captchaErrorDescription: t(siteText, 'contact_toast_captcha_error', lang),
  };
}

async function ContactHeader({ params }: Params) {
  return <PageHeader params={params} crumbs={crumbs} heading={{ textKey: 'contact_us_heading' }} />;
}

async function EnquiryForm({ params }: Params) {
  const { lang } = await params;
  const [siteText, equipment] = await Promise.all([getSiteText(), getEquipment()]);
  return (
    <>
      <Stack gap="4" minW="0">
        <SectionHeading href="#enquiry" fontSize={headingSize}>
          {t(siteText, 'contact_form_heading', lang)}
        </SectionHeading>
        <Text fontSize={{ base: 'md', md: 'lg' }}>{t(siteText, 'contact_form_description', lang)}</Text>
      </Stack>
      <ContactForm
        lang={lang}
        equipment={equipment
          .filter((item) => item.for_sale)
          .map((item) => ({ id: item._id, label: localize(item.name, lang) }))}
        categories={contactCategories.map(({ id, textKey }) => ({ id, label: t(siteText, textKey, lang) }))}
        countryOptions={countryCodes
          .map((code) => ({ code, name: countryName(code, lang) }))
          .sort((a, b) => a.name.localeCompare(b.name, lang))}
        labels={formLabels(siteText, lang)}
      />
    </>
  );
}

function EnquiryFormSkeleton() {
  return (
    <>
      <Stack gap="4">
        <Skeleton h={headingHeight} w={{ base: '4/5', md: '96' }} />
        <SkeletonText noOfLines={3} gap="3" />
      </Stack>
      <ContactFormSkeleton />
    </>
  );
}

function toCard(contact: RegionalContact, lang: string, closed: string): RegionalContactCard {
  const address = contact.address?.trim() || null;
  const dayName = new Intl.DateTimeFormat(lang, { weekday: 'long', timeZone: 'UTC' });
  return {
    id: contact._id,
    name: localize(contact.name, lang),
    address,
    mapsUrl: address
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address.replace(/\s*\n\s*/g, ', '))}`
      : null,
    email: contact.email?.trim() || null,
    people: (contact.people ?? []).map((person) => ({
      id: person._key,
      name: person.name,
      photo: person.photo,
      position: localize(person.position, lang),
      // Older entries stored a localized object here, so only plain strings are used
      nationality: typeof person.nationality === 'string' ? person.nationality.trim() : '',
      phone: person.phone?.trim() ?? '',
      telUrl: `tel:${(person.phone ?? '').replace(/[^\d+]/g, '')}`,
    })),
    // 2024-01-01 is a Monday
    hours: contact.hours
      ? weekdays.map((day, index) => ({
          day: dayName.format(new Date(Date.UTC(2024, 0, 1 + index))),
          value: contact.hours?.[day]?.trim() || closed,
        }))
      : [],
  };
}

async function RegionalContactsSection({ params }: Params) {
  const { lang } = await params;
  const [siteText, contacts] = await Promise.all([getSiteText(), getRegionalContacts()]);
  return (
    <>
      <Stack gap="4" align="flex-start" minW="0">
        <SectionHeading href="#regional-contacts" fontSize={headingSize}>
          {t(siteText, 'contact_regions_heading', lang)}
        </SectionHeading>
        <Text fontSize={{ base: 'md', md: 'lg' }}>{t(siteText, 'contact_regions_description', lang)}</Text>
      </Stack>
      {contacts.length === 0 ? (
        <ListEmptyState icon={<LuMapPin />} title={t(siteText, 'contact_regions_empty', lang)} />
      ) : (
        <div>
          <RegionalContacts
            contacts={contacts.map((contact) => toCard(contact, lang, t(siteText, 'contact_hours_closed', lang)))}
            labels={{
              previous: t(siteText, 'common_previous', lang),
              next: t(siteText, 'common_next', lang),
              hours: t(siteText, 'contact_hours_heading', lang),
            }}
          />
        </div>
      )}
    </>
  );
}

function RegionalContactsSectionSkeleton() {
  return (
    <>
      <Stack gap="4">
        <Skeleton h={headingHeight} w={{ base: '4/5', md: '96' }} />
        <SkeletonText noOfLines={2} gap="3" />
      </Stack>
      <RegionalContactsSkeleton />
    </>
  );
}

export default function ContactUsPage(props: PageProps<'/[lang]/contact-us'>) {
  return (
    <main>
      <Suspense fallback={<PageHeaderSkeleton crumbs={crumbs} />}>
        <ContactHeader params={props.params} />
      </Suspense>
      <Section
        id="enquiry"
        reveal={false}
        contentProps={{
          display: 'grid',
          gridTemplateColumns: { base: 'minmax(0, 1fr)', lg: 'repeat(2, minmax(0, 1fr))' },
          alignItems: 'start',
          gap: { base: 8, lg: 14 },
          py: { base: 8, sm: 12 },
        }}
      >
        <Suspense fallback={<EnquiryFormSkeleton />}>
          <EnquiryForm params={props.params} />
        </Suspense>
      </Section>
      <Section
        id="regional-contacts"
        contentProps={{ direction: 'column', gap: { base: 7, md: 10 }, py: { base: 14, sm: 20 } }}
      >
        <Suspense fallback={<RegionalContactsSectionSkeleton />}>
          <RegionalContactsSection params={props.params} />
        </Suspense>
      </Section>
    </main>
  );
}
