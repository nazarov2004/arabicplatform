import { SITE_IMAGE, SITE_NAME, absoluteUrl } from "@/lib/site";

export function pageHead(
  title: string,
  description: string,
  path: string,
  options?: { index?: boolean; jsonLd?: object[] },
) {
  const url = absoluteUrl(path);
  const index = options?.index !== false;

  return {
    meta: [
      { title },
      { name: "description", content: description },
      {
        name: "robots",
        content: index ? "index, follow, max-image-preview:large, max-snippet:-1" : "noindex, follow",
      },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: url },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:locale", content: "uz_UZ" },
      { property: "og:image", content: SITE_IMAGE },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: SITE_IMAGE },
    ],
    links: index ? [{ rel: "canonical", href: url }] : [],
    scripts: (options?.jsonLd ?? []).map((data) => ({
      type: "application/ld+json",
      children: JSON.stringify(data),
    })),
  };
}
