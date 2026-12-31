import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const OG_IMAGE = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "Decimal — Run your school with clarity",
};

type PageMetadataInput = {
  title?: string;
  description: string;
  path: string;
  keywords?: string[];
  type?: "website" | "article";
  noIndex?: boolean;
};

/**
 * Build consistent per-page metadata: title template, canonical URL,
 * Open Graph and Twitter card data.
 */
export function createMetadata({
  title,
  description,
  path,
  keywords,
  type = "website",
  noIndex = false,
}: PageMetadataInput): Metadata {
  const fullTitle = title ? `${title} · ${SITE_NAME}` : "Decimal — Run your school with clarity";
  const canonical = path === "/" ? "/" : path;
  const url = path === "/" ? SITE_URL : `${SITE_URL}${path}`;

  return {
    ...(title ? { title } : {}),
    description,
    ...(keywords?.length ? { keywords } : {}),
    alternates: { canonical },
    ...(noIndex
      ? { robots: { index: false, follow: false } }
      : { robots: { index: true, follow: true } }),
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: SITE_NAME,
      locale: "en_KE",
      type,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [OG_IMAGE.url],
    },
  };
}
