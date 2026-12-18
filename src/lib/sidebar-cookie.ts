const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

export function buildSidebarStateCookie(open: boolean): string {
  return `__Host-sidebar_state=${open ? "true" : "false"}; Path=/; Max-Age=${SIDEBAR_COOKIE_MAX_AGE}; Secure; SameSite=Lax`;
}

export function expireLegacySidebarCookie(): string {
  return "sidebar_state=; Path=/; Max-Age=0; SameSite=Lax";
}
