'use client';

import { NativeSelect } from '@chakra-ui/react';
import { usePathname, useRouter } from 'next/navigation';
import { Suspense } from 'react';

const LANGUAGES = [
  { locale: 'en', label: 'English' },
  { locale: 'th', label: 'ไทย' },
];

// usePathname() needs request data, so it lives inside its own Suspense boundary
export function LanguageSelect(props: { lang: string; label: string }) {
  return (
    <Suspense fallback={<LanguageSelectView {...props} pathname="" />}>
      <LanguageSelectWithPathname {...props} />
    </Suspense>
  );
}

function LanguageSelectWithPathname(props: { lang: string; label: string }) {
  return <LanguageSelectView {...props} pathname={usePathname()} />;
}

function LanguageSelectView({ lang, label, pathname }: { lang: string; label: string; pathname: string }) {
  const router = useRouter();

  const pathFor = (locale: string) => {
    const rest = pathname.split('/').slice(2).join('/');
    return `/${locale}${rest ? `/${rest}` : ''}`;
  };

  return (
    <NativeSelect.Root size="xs">
      <NativeSelect.Field aria-label={label} value={lang} onChange={(e) => router.push(pathFor(e.target.value))}>
        {LANGUAGES.map(({ locale, label }) => (
          <option key={locale} value={locale}>
            {label}
          </option>
        ))}
      </NativeSelect.Field>
      <NativeSelect.Indicator />
    </NativeSelect.Root>
  );
}
