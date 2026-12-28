import type { Metadata } from 'next';
import { Suspense } from 'react';
import { fixedPageMetadata } from '@/lib/metadata';
import { AboutUs } from './about-us';
import { CapabilitiesSection } from './capabilities-section';
import { CareersSection } from './careers-section';
import { ContactUsSection } from './contact-us-section';
import { FleetSection } from './fleet-section';
import { Locations } from './locations';
import { NewsSection } from './news-section';
import { ProjectsSection } from './projects-section';
import { StatsSection } from './stats-section';
import { Hero, HeroSkeleton } from './hero';
import {
  AboutUsSkeleton,
  CapabilitiesSkeleton,
  CareersSkeleton,
  ContactUsSkeleton,
  FleetSkeleton,
  LocationsSkeleton,
  NewsSkeleton,
  ProjectsSkeleton,
  StatsSkeleton,
} from './section-skeletons';

export async function generateMetadata({ params }: PageProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params;
  return fixedPageMetadata(lang, 'home', '');
}

async function HomeSections({ params }: Pick<PageProps<'/[lang]'>, 'params'>) {
  const { lang } = await params;
  return (
    <>
      <Hero lang={lang} />
      <StatsSection lang={lang} />
      <Locations lang={lang} />
      <AboutUs lang={lang} />
      <CapabilitiesSection lang={lang} />
      <ProjectsSection lang={lang} />
      <NewsSection lang={lang} />
      <FleetSection lang={lang} />
      <CareersSection lang={lang} />
      <ContactUsSection lang={lang} />
    </>
  );
}

// The route params are only known at request time for a language that wasn't prerendered, so they're read
// inside Suspense, with the sections' skeletons as the fallback
export default function Home({ params }: PageProps<'/[lang]'>) {
  return (
    <main>
      <Suspense
        fallback={
          <>
            <HeroSkeleton />
            <StatsSkeleton />
            <LocationsSkeleton />
            <AboutUsSkeleton />
            <CapabilitiesSkeleton />
            <ProjectsSkeleton />
            <NewsSkeleton />
            <FleetSkeleton />
            <CareersSkeleton />
            <ContactUsSkeleton />
          </>
        }
      >
        <HomeSections params={params} />
      </Suspense>
    </main>
  );
}
