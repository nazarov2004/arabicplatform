export function createCspNonce(cryptoApi: Crypto = globalThis.crypto): string {
  const bytes = cryptoApi.getRandomValues(new Uint8Array(32));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

export function buildContentSecurityPolicy(nonce: string, isHtml = true): string {
  if (!isHtml) {
    return "default-src 'none'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'";
  }
  const nonceSource = `'nonce-${nonce}'`;
  return [
    "default-src 'self'",
    `script-src 'self' ${nonceSource}`,
    `script-src-elem 'self' ${nonceSource}`,
    "script-src-attr 'none'",
    `style-src 'self' https://fonts.googleapis.com ${nonceSource}`,
    `style-src-elem 'self' https://fonts.googleapis.com ${nonceSource}`,
    "style-src-attr 'unsafe-inline'",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self'",
    "media-src 'self' blob:",
    "connect-src 'self'",
    "frame-src 'self' https://www.youtube.com",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
  ].join("; ");
}

export function shouldUseReportOnly(isDevelopment: boolean, setting?: string): boolean {
  return isDevelopment || setting === "true";
}
