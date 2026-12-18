import type { Metadata } from "next";
import { localeAlternates } from "@/lib/routes";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/contact-us">): Promise<Metadata> {
  const { lang } = await params;
  return { title: "Contact Us", alternates: localeAlternates(lang, "/contact-us") };
}

export default function ContactUsPage() {
  return (
    <main>
      <h1>Contact Us</h1>
    </main>
  );
}
