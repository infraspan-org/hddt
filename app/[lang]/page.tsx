import { Sections } from '@/components/section';
import { AboutUs } from './about-us';
import { Capabilities } from './capabilities';
import { ContactUsSection } from './contact-us-section';
import { NewsSection } from './news-section';
import { ProjectsSection } from './projects-section';
import { Specialties } from './specialties';
import { Hero } from './hero';

export default async function Home({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params;
  return (
    <main>
      <Sections>
        <Hero lang={lang} />
        <AboutUs lang={lang} />
        <Capabilities lang={lang} />
        <Specialties lang={lang} />
        <ProjectsSection lang={lang} />
        <NewsSection lang={lang} />
        <ContactUsSection lang={lang} />
      </Sections>
    </main>
  );
}
