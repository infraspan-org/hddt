import { Sections } from '@/components/section';
import { AboutUs } from './about-us';
import { Hero } from './hero';

export default async function Home({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params;
  return (
    <main>
      <Sections>
        <Hero lang={lang} />
        <AboutUs lang={lang} />
      </Sections>
    </main>
  );
}
