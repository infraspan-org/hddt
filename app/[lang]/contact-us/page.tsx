import type { Metadata } from 'next';
import { fixedPageMetadata } from '@/lib/metadata';
import { PageHeading } from '../page-heading';

export async function generateMetadata({ params }: PageProps<'/[lang]/contact-us'>): Promise<Metadata> {
  const { lang } = await params;
  return fixedPageMetadata(lang, 'contact_us', '/contact-us', {
    headingKey: 'contact_us_heading',
    title: 'Contact Us',
  });
}

export default function ContactUsPage({ params }: PageProps<'/[lang]/contact-us'>) {
  return (
    <main>
      <PageHeading params={params} textKey="contact_us_heading" />
    </main>
  );
}
