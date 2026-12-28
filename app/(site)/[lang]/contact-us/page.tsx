import type { Metadata } from 'next';
import { fixedPageMetadata } from '@/lib/metadata';
import { PageHeader } from '@/components/layout/page-header';

export async function generateMetadata({ params }: PageProps<'/[lang]/contact-us'>): Promise<Metadata> {
  const { lang } = await params;
  return fixedPageMetadata(lang, 'contact_us', '/contact-us', 'contact_us_heading');
}

export default function ContactUsPage({ params }: PageProps<'/[lang]/contact-us'>) {
  return (
    <main>
      <PageHeader
        params={params}
        crumbs={[{ textKey: 'nav_home', href: '/' }, { textKey: 'nav_contact_us' }]}
        heading={{ textKey: 'home_contact_us_heading' }}
      />
    </main>
  );
}
