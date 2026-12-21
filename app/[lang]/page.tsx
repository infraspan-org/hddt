import { Hero } from './hero';

export default async function Home({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params;
  return (
    <main>
      <Hero lang={lang} />
    </main>
  );
}
