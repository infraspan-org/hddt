import type { Metadata } from 'next';
import { localeAlternates } from '@/lib/routes';
import { PageHeading } from '../page-heading';

export async function generateMetadata({ params }: PageProps<'/[lang]/gallery'>): Promise<Metadata> {
  const { lang } = await params;
  return { title: 'Gallery', alternates: localeAlternates(lang, '/gallery') };
}

export default function GalleryPage({ params }: PageProps<'/[lang]/gallery'>) {
  return (
    <main>
      <PageHeading params={params} textKey="gallery_heading" />
    </main>
  );
}
