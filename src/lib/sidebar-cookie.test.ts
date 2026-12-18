import { describe, expect, it } from "vitest";

import { buildSidebarStateCookie, expireLegacySidebarCookie } from "./sidebar-cookie";

describe("sidebar preference cookie", () => {
  it.each([true, false])("writes only the boolean value %s with secure host attributes", (open) => {
    const cookie = buildSidebarStateCookie(open);

    expect(cookie).toBe(
      `__Host-sidebar_state=${open}; Path=/; Max-Age=604800; Secure; SameSite=Lax`,
    );
    expect(cookie).not.toMatch(/(?:^|; )Domain=/i);
    expect(cookie).not.toMatch(/(?:^|; )HttpOnly/i);
  });

  it("expires the legacy cookie", () => {
    expect(expireLegacySidebarCookie()).toBe(
      "sidebar_state=; Path=/; Max-Age=0; SameSite=Lax",
    );
  });
});
