import type { Metadata } from 'next';
import { fixedPageMetadata } from '@/lib/metadata';
import { PageHeader } from '../page-header';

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
      <PageHeader
        params={params}
        crumbs={[{ textKey: 'nav_home', href: '/' }, { textKey: 'nav_contact_us' }]}
        bulletKey="home_contact_us_bullet"
        heading={{ textKey: 'home_contact_us_heading' }}
      />
    </main>
  );
}
