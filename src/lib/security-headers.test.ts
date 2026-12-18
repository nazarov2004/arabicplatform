import { describe, expect, it } from "vitest";

import {
  buildContentSecurityPolicy,
  createCspNonce,
  shouldUseReportOnly,
} from "./security-headers";
import { getCspNonce, withCspNonce } from "./csp-nonce-context.server";

describe("security headers", () => {
  it("creates cryptographically random CSP nonces in valid base64 form", () => {
    const first = createCspNonce();
    const second = createCspNonce();

    expect(first).not.toBe(second);
    expect(atob(first)).toHaveLength(32);
    expect(first).toMatch(/^[A-Za-z0-9+/]+={0,2}$/);
  });

  it("restricts scripts without unsafe inline or eval and includes the required directives", () => {
    const policy = buildContentSecurityPolicy("abc123");

    expect(policy).toContain("script-src 'self' 'nonce-abc123'");
    expect(policy).toContain("script-src-elem 'self' 'nonce-abc123'");
    expect(policy).toContain("script-src-attr 'none'");
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("base-uri 'none'");
    expect(policy).toContain("frame-ancestors 'none'");
    expect(policy).not.toMatch(/script-src(?:-elem|-attr)? [^;]*'unsafe-inline'/);
    expect(policy).not.toMatch(/script-src(?:-elem|-attr)? [^;]*'unsafe-eval'/);
    expect(policy).toContain("style-src-attr 'unsafe-inline'");
    expect(policy).toContain("https://fonts.googleapis.com");
    expect(policy).toContain("https://fonts.gstatic.com");
    expect(policy).toContain("https://www.youtube.com");
    expect(policy).not.toContain("youtube-nocookie.com");
  });

  it("uses a restrictive static-resource policy without a nonce", () => {
    expect(buildContentSecurityPolicy("unused", false)).toBe(
      "default-src 'none'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
    );
  });

  it("defaults development to report-only while production enforces unless explicitly overridden", () => {
    expect(shouldUseReportOnly(true)).toBe(true);
    expect(shouldUseReportOnly(false)).toBe(false);
    expect(shouldUseReportOnly(false, "true")).toBe(true);
    expect(shouldUseReportOnly(false, "false")).toBe(false);
  });

  it("keeps simultaneous request nonce contexts isolated", async () => {
    const [first, second] = await Promise.all([
      Promise.resolve().then(() => withCspNonce("first-request", async () => {
        await new Promise((resolve) => setTimeout(resolve, 5));
        return getCspNonce();
      })),
      Promise.resolve().then(() => withCspNonce("second-request", async () => {
        await new Promise((resolve) => setTimeout(resolve, 1));
        return getCspNonce();
      })),
    ]);

    expect(first).toBe("first-request");
    expect(second).toBe("second-request");
  });
});
