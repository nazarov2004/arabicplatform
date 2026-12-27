export const SITE_URL = "https://muallimisoniy.vercel.app";
export const SITE_NAME = "Muallimi Soniy";
export const SITE_IMAGE = `${SITE_URL}/images/lingora-hero-bird.webp`;

export function absoluteUrl(path: string) {
  if (!path || path === "/") return `${SITE_URL}/`;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
