import Link from "next/link";
import { Suspense } from "react";
import { navItems } from "@/lib/routes";
import { sanityFetch } from "@/sanity/lib/client";
import { localize } from "@/sanity/lib/localize";

type NavLabels = Record<string, Record<string, string | null> | null> | null;

const labelFields = {
  Home: "navHome",
  Projects: "navProjects",
  "Contact Us": "navContact",
  Gallery: "navGallery",
  News: "navNews",
} as const;

function NavLinks({ lang, labels }: { lang: string; labels?: NavLabels }) {
  return (
    <nav aria-label="Main">
      <ul style={{ display: "flex", gap: "1rem", listStyle: "none", padding: "1rem" }}>
        {navItems.map(({ href, label }) => (
          <li key={label}>
            <Link href={`/${lang}${href}`}>
              {localize(labels?.[labelFields[label]], lang, label)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

async function CmsNav({ lang }: { lang: string }) {
  const labels = await sanityFetch<NavLabels>(`*[_id == "uiStrings"][0]`);
  return <NavLinks lang={lang} labels={labels} />;
}

export function Nav({ lang }: { lang: string }) {
  return (
    <Suspense fallback={<NavLinks lang={lang} />}>
      <CmsNav lang={lang} />
    </Suspense>
  );
}
