import type { Metadata } from 'next';
import { Suspense } from 'react';
import { fixedPageMetadata } from '@/lib/metadata';
import { AboutUs } from '@/components/home/about-us';
import { CapabilitiesSection } from '@/components/home/capabilities-section';
import { CareersSection } from '@/components/home/careers-section';
import { ContactUsSection } from '@/components/home/contact-us-section';
import { FleetSection } from '@/components/home/fleet-section';
import { Locations } from '@/components/home/locations';
import { NewsSection } from '@/components/home/news-section';
import { ProjectsSection } from '@/components/home/projects-section';
import { StatsSection } from '@/components/home/stats-section';
import { Hero, HeroSkeleton } from '@/components/home/hero';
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
} from '@/components/home/section-skeletons';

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
