import type { Metadata } from "next";
import { SITE, OG_IMAGE } from "@/lib/site";

/** Same @ids every CodeLove site uses, so Google ties all sites to one organisation and founder. */
const ORG_ID = `${SITE.brandUrl}/#organization`;
const PERSON_ID = "https://gowtham.codelove.in/#person";
const WEBSITE_ID = `${SITE.url}/#website`;

export function absoluteUrl(path: string): string {
  if (path === "/" || path === "") return `${SITE.url}/`;
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${SITE.url}${clean.endsWith("/") ? clean : `${clean}/`}`;
}

export function pageMeta({ title, description, path, absoluteTitle }: { title: string; description: string; path: string; absoluteTitle?: boolean }): Metadata {
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: absoluteUrl(path) },
    openGraph: { type: "website", url: absoluteUrl(path), siteName: SITE.name, title, description, images: [{ url: OG_IMAGE.url, width: OG_IMAGE.width, height: OG_IMAGE.height, alt: OG_IMAGE.alt }] },
    twitter: { card: "summary_large_image", title, description, images: [{ url: OG_IMAGE.url, alt: OG_IMAGE.alt }] },
  };
}

export function siteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Person", "@id": PERSON_ID, name: SITE.creator, alternateName: ["Gowthamraj", "Gowtham Raj"], url: SITE.creatorUrl },
      { "@type": "Organization", "@id": ORG_ID, name: SITE.brand, url: SITE.brandUrl, founder: { "@id": PERSON_ID } },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: `${SITE.url}/`,
        name: SITE.name,
        alternateName: ["AudioTranslator", "Audio Translator by CodeLove", "CodeLove Audio Translator", "Free audio translator to English", SITE.domain],
        description: SITE.description,
        inLanguage: "en",
        publisher: { "@id": ORG_ID },
        creator: { "@id": PERSON_ID },
      },
    ],
  };
}

export function toolJsonLd({ name, description, path }: { name: string; description: string; path: string }) {
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${url}#app`,
        name,
        url,
        description,
        image: `${SITE.url}${OG_IMAGE.url}`,
        applicationCategory: "MultimediaApplication",
        applicationSubCategory: "Speech translation",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript and a modern web browser.",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: ["Audio to English in 20 languages", "Video translation", "English subtitles (SRT, VTT)", "English audio (text to speech)", "Video to English audio in sync", "Timestamps for every line", "20 source languages"],
        inLanguage: "en",
        isPartOf: { "@id": WEBSITE_ID },
        publisher: { "@id": ORG_ID },
        creator: { "@id": PERSON_ID },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "CodeLove", item: SITE.brandUrl },
          { "@type": "ListItem", position: 2, name: SITE.name, item: `${SITE.url}/` },
          ...(path !== "/" ? [{ "@type": "ListItem", position: 3, name, item: url }] : []),
        ],
      },
    ],
  };
}
