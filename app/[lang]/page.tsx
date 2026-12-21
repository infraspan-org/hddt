import { Sections } from '@/components/section';
import { Hero } from './hero';

export default async function Home({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params;
  return (
    <main>
      <Sections>
        <Hero lang={lang} />
      </Sections>
    </main>
  );
}
