import { Box, Breadcrumb, Flex } from '@chakra-ui/react';
import Link from 'next/link';
import { Fragment, Suspense } from 'react';
import { Section } from '@/components/section';
import { SectionBullet } from '@/components/section-bullet';
import { getSiteText, t, type SiteText, type SiteTextKey } from '@/sanity/lib/siteText';

// Hrefs are paths without the locale, e.g. '/projects'.
// A breadcrumb is either a Site text key or literal text (e.g. an article title). The last one is the current page.
export type Crumb = { textKey: SiteTextKey; href?: string } | { text: string; href?: string };

type Props = {
  params: Promise<{ lang: string }>;
  crumbs: Crumb[];
  bulletKey: SiteTextKey;
  // Literal heading text, or a Site text key
  heading: { textKey: SiteTextKey } | { text: string };
};

const text = (siteText: SiteText | undefined, lang: string, value: { textKey: SiteTextKey } | { text: string }) =>
  'textKey' in value ? t(siteText, value.textKey, lang) : value.text;

function PageHeaderContent({
  lang,
  crumbs,
  bulletKey,
  heading,
  siteText,
}: Omit<Props, 'params'> & { lang: string; siteText?: SiteText }) {
  return (
    <Section tone="even" id="page-header" contentProps={{ direction: 'column', pb: { base: 8, sm: 12 } }}>
      <Breadcrumb.Root pt="9" pb="7">
        <Breadcrumb.List>
          {crumbs.map((crumb, index) => {
            const label = text(siteText, lang, crumb);
            const isLast = index === crumbs.length - 1;
            return (
              <Fragment key={index}>
                <Breadcrumb.Item>
                  {isLast || !crumb.href ? (
                    <Breadcrumb.CurrentLink>{label}</Breadcrumb.CurrentLink>
                  ) : (
                    <Breadcrumb.Link asChild textDecoration="underline">
                      <Link href={`/${lang}${crumb.href === '/' ? '' : crumb.href}`}>{label}</Link>
                    </Breadcrumb.Link>
                  )}
                </Breadcrumb.Item>
                {!isLast && <Breadcrumb.Separator>/</Breadcrumb.Separator>}
              </Fragment>
            );
          })}
        </Breadcrumb.List>
      </Breadcrumb.Root>
      <Flex direction="column" align="flex-start" minW="0">
        <SectionBullet href="#page-header" mb="4">
          {t(siteText, bulletKey, lang)}
        </SectionBullet>
        <Box as="h1" fontSize={{ base: '3xl', lg: '4xl', xl: '5xl' }}>
          {text(siteText, lang, heading)}
        </Box>
      </Flex>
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
        <PageHeaderContent crumbs={props.crumbs} bulletKey={props.bulletKey} heading={props.heading} lang="en" />
      }
    >
      <CmsPageHeader {...props} />
    </Suspense>
  );
}
