import type { Metadata } from 'next';
import { fixedPageMetadata } from '@/lib/metadata';
import { AboutUs } from './about-us';
import { CapabilitiesSection } from './capabilities-section';
import { CareersSection } from './careers-section';
import { ContactUsSection } from './contact-us-section';
import { FleetSection } from './fleet-section';
import { Locations } from './locations';
import { MobiliseSection } from './mobilise-section';
import { NewsSection } from './news-section';
import { ProjectsSection } from './projects-section';
import { StatsSection } from './stats-section';
import { Hero } from './hero';

export async function generateMetadata({ params }: PageProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params;
  return fixedPageMetadata(lang, 'home', '');
}

export default async function Home({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params;
  return (
    <main>
      <Hero lang={lang} />
      <AboutUs lang={lang} />
      <div className="defer-section">
        <StatsSection lang={lang} />
      </div>
      <div className="defer-section">
        <Locations lang={lang} />
      </div>
      <div className="defer-section">
        <CapabilitiesSection lang={lang} />
      </div>
      <div className="defer-section">
        <ProjectsSection lang={lang} />
      </div>
      {/* <MobiliseSection lang={lang} /> */}
      <div className="defer-section">
        <NewsSection lang={lang} />
      </div>
      <div className="defer-section">
        <FleetSection lang={lang} />
      </div>
      <div className="defer-section">
        <CareersSection lang={lang} />
      </div>
      <div className="defer-section">
        <ContactUsSection lang={lang} />
      </div>
    </main>
  );
}
