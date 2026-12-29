import { Box, Breadcrumb, Flex, HStack, Skeleton } from '@chakra-ui/react';
import Link from 'next/link';
import { Fragment, Suspense } from 'react';
import {
  LuBriefcase,
  LuHardHat,
  LuHouse,
  LuMapPin,
  LuNewspaper,
  LuPhone,
  LuTruck,
  LuUser,
  LuWrench,
} from 'react-icons/lu';
import { Section } from '@/components/ui/section';
import { SectionHeading } from '@/components/ui/section-heading';
import { fill } from '@/lib/template';
import { getSiteText, t, type SiteText, type SiteTextKey } from '@/sanity/lib/siteText';

// Hrefs are paths without the locale, e.g. '/projects'.
// A breadcrumb is either a Site texts key or literal text (e.g. an article title). The last one is the current page.
export type Crumb = { textKey: SiteTextKey; href?: string } | { text: string; href?: string };

type Props = {
  params: Promise<{ lang: string }>;
  crumbs: Crumb[];
  // Literal heading text, or a Site texts key. Leave out to show only the breadcrumbs.
  // `fill` replaces {placeholders} in the text with other Site texts values
  heading?: { textKey: SiteTextKey; fill?: Record<string, SiteTextKey> } | { text: string };
  // Extra content shown under the heading, in the same section
  children?: React.ReactNode;
};

const crumbIcons: Partial<Record<SiteTextKey, React.ReactNode>> = {
  nav_home: <LuHouse />,
  nav_about_us: <LuUser />,
  nav_projects: <LuHardHat />,
  nav_news: <LuNewspaper />,
  nav_locations: <LuMapPin />,
  nav_contact_us: <LuPhone />,
  nav_capabilities: <LuWrench />,
  nav_fleet: <LuTruck />,
  nav_careers: <LuBriefcase />,
};

const text = (
  siteText: SiteText | undefined,
  lang: string,
  value: { textKey: SiteTextKey; fill?: Record<string, SiteTextKey> } | { text: string }
) => {
  if (!('textKey' in value)) return value.text;
  const label = t(siteText, value.textKey, lang);
  if (!value.fill) return label;
  return fill(
    label,
    Object.fromEntries(Object.entries(value.fill).map(([name, key]) => [name, t(siteText, key, lang)]))
  );
};

function PageHeaderContent({
  lang,
  crumbs,
  heading,
  siteText,
  children,
}: Omit<Props, 'params'> & { lang: string; siteText?: SiteText }) {
  return (
    <Section id="page-header" reveal={false} contentProps={{ direction: 'column', pb: { base: 8, sm: 12 } }}>
      <Breadcrumb.Root pt="9" pb="7">
        <Breadcrumb.List flexWrap="nowrap" gap={{ base: '1.5', sm: '2' }}>
          {crumbs.map((crumb, index) => {
            const label = text(siteText, lang, crumb);
            const icon = 'textKey' in crumb ? crumbIcons[crumb.textKey] : undefined;
            const isLast = index === crumbs.length - 1;
            return (
              <Fragment key={index}>
                <Breadcrumb.Item minW="0" flexShrink={isLast ? 1 : 0}>
                  {isLast || !crumb.href ? (
                    <Breadcrumb.CurrentLink display="inline-flex" alignItems="center" gap="1.5" minW="0">
                      {icon}
                      <Box as="span" truncate>
                        {label}
                      </Box>
                    </Breadcrumb.CurrentLink>
                  ) : (
                    <Breadcrumb.Link
                      asChild
                      textDecoration="underline"
                      display="inline-flex"
                      alignItems="center"
                      gap="1.5"
                      whiteSpace="nowrap"
                    >
                      <Link href={`/${lang}${crumb.href === '/' ? '' : crumb.href}`}>
                        {icon}
                        {label}
                      </Link>
                    </Breadcrumb.Link>
                  )}
                </Breadcrumb.Item>
                {!isLast && <Breadcrumb.Separator flexShrink={0}>/</Breadcrumb.Separator>}
              </Fragment>
            );
          })}
        </Breadcrumb.List>
      </Breadcrumb.Root>
      {heading && (
        <Flex direction="column" align="flex-start" minW="0">
          <SectionHeading as="h1" href="#page-header" fontSize={{ base: '3xl', lg: '4xl', xl: '5xl' }}>
            {text(siteText, lang, heading)}
          </SectionHeading>
        </Flex>
      )}
      {children}
    </Section>
  );
}

// Same layout as PageHeaderContent, shown while the Site texts loads
export function PageHeaderSkeleton({
  crumbs,
  heading = true,
  children,
}: Pick<Props, 'crumbs' | 'children'> & { heading?: boolean }) {
  return (
    <Section id="page-header" reveal={false} contentProps={{ direction: 'column', pb: { base: 8, sm: 12 } }}>
      <HStack pt="9" pb="7" gap="2" h="5" boxSizing="content-box">
        {crumbs.map((_, index) => (
          <Skeleton key={index} h="4" w="20" />
        ))}
      </HStack>
      {heading && (
        <Flex direction="column" align="flex-start" minW="0">
          <Skeleton h={{ base: '8', lg: '9', xl: '12' }} w={{ base: '4/5', md: '1/2' }} />
        </Flex>
      )}
      {children}
    </Section>
  );
}

async function CmsPageHeader({ params, ...props }: Props) {
  const { lang } = await params;
  return <PageHeaderContent {...props} lang={lang} siteText={await getSiteText()} />;
}

// Breadcrumbs, section bullet and page title shared by every page except home
export function PageHeader(props: Props) {
  return (
    <Suspense
      fallback={
        <PageHeaderSkeleton crumbs={props.crumbs} heading={!!props.heading}>
          {props.children}
        </PageHeaderSkeleton>
      }
    >
      <CmsPageHeader {...props} />
    </Suspense>
  );
}
