import type { Metadata } from "next";
import { localeAlternates } from "@/lib/routes";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/gallery">): Promise<Metadata> {
  const { lang } = await params;
  return { title: "Gallery", alternates: localeAlternates(lang, "/gallery") };
}

export default function GalleryPage() {
  return (
    <main>
      <h1>Gallery</h1>
    </main>
  );
}
