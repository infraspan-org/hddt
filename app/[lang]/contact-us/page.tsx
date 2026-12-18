import type { Metadata } from 'next';
import { localeAlternates } from '@/lib/routes';
import { PageHeading } from '../page-heading';

export async function generateMetadata({ params }: PageProps<'/[lang]/contact-us'>): Promise<Metadata> {
  const { lang } = await params;
  return { title: 'Contact Us', alternates: localeAlternates(lang, '/contact-us') };
}

export default function ContactUsPage({ params }: PageProps<'/[lang]/contact-us'>) {
  return (
    <main>
      <PageHeading params={params} textKey="contact_us_heading" />
    </main>
  );
}
