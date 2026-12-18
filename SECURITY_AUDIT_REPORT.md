# Security hardening and re-audit

**Standard:** OWASP ASVS 5.0.0, scoped to applicable L1/L2 controls  
**Date:** 2026-12-18  
**Branch:** `security/csp-cookie-hardening`  
**Deployment:** No production deployment or external production-domain test was performed.

## Previous findings and changes

- **V3.4.3 (L2):** Replaced the incomplete policy with a default-deny baseline and resource-specific directives. Production HTML receives a fresh nonce in `script-src` and `script-src-elem`; no script policy allows `unsafe-inline` or `unsafe-eval`. `base-uri`, `object-src`, and `frame-ancestors` are explicitly restricted. HTML responses are not shared-cacheable.
- **V3.3.1 (L1), V3.3.2 and V3.3.3 (L2):** Sidebar preference now uses `__Host-sidebar_state`, `Secure`, `Path=/`, `SameSite=Lax`, a seven-day expiry, no `Domain`, and only a boolean value. The legacy cookie is expired when the preference is next written. `HttpOnly` is intentionally omitted because this non-secret preference is client-readable.
- **V2.2.2, V2.3.1, V8.2.1, V8.3.1:** These are not counted as security defects in the current architecture. There is no server-authoritative user input, private resource, account, role, or protected operation. Client-side lesson sequencing remains a UX feature; do not use it to protect future private/paid content.

## CSP behavior

- Nonce source: Web Crypto `getRandomValues()` with 32 random bytes, encoded as Base64.
- Scope: generated inside each server request; passed with request-scoped `AsyncLocalStorage`; nonce values are not stored globally.
- TanStack Router `ssr.nonce` covers framework hydration scripts and head/body assets. Chart inline style receives the same nonce.
- Development defaults to `Content-Security-Policy-Report-Only`; production build preview and production default to enforced `Content-Security-Policy`. `CSP_REPORT_ONLY=true` is an explicit override for observation.
- Allowed external sources found in source: `fonts.googleapis.com`, `fonts.gstatic.com`, `www.youtube.com`. No `youtube-nocookie.com`, external API fetch, external image, or external media source was found.
- Existing React inline style attributes require the narrowly scoped `style-src-attr 'unsafe-inline'`; this is not present in any script directive. Nonce-protected style elements are used for the chart CSS.
- Vercel static asset paths receive a restrictive CSP from `vercel.json`; function responses set per-response CSP. Verify Vercel header precedence and every response type on a deployed Preview before relying on it.

## Other response headers

`vercel.json` supplies one-year HSTS, `nosniff`, referrer policy, permissions policy, X-Frame-Options, and a restrictive static CSP. The SSR server adds the application headers and only emits HSTS when the request URL is HTTPS. HSTS `includeSubDomains` and `preload` remain disabled pending domain/subdomain review.

## Tests and verification

- `npm run lint` (TypeScript): **PASS** after changes.
- New security/cookie tests: **8 passed** (nonce generation and parallel context isolation, CSP directives and mode, cookie value/attributes and old-cookie expiry).
- Full `npm test`: **13 passed, 1 failed**. The failure is the existing lesson-content expectation in `src/test/learning-rules.test.ts`; security changes do not touch lesson data or that test.
- `npm run build`: **PASS**, Nitro generated `.vercel/output` for Vercel/Node 24. Existing Vite warnings remain about large chunks and module-level `use client` directives.
- `npm audit`: **0 vulnerabilities**.
- Nitro production preview smoke: 12 concurrent SSR requests returned 200 with 12 unique nonces; all three tested routes had CSP, matching inline-script nonces, and `private, no-store`. A 404 response also had CSP, nonce, and `no-store`.
- Development server smoke: returned 200 with `Content-Security-Policy-Report-Only`, no enforced CSP, and nonce markup.
- `CSP_REPORT_ONLY=true` production-preview smoke: returned 200 with Report-Only only, nonce markup, and `private, no-store`.
- Static preview smoke: logo, a bundled audio file, PDF, and `robots.txt` returned 200. Nitro preview does not apply `vercel.json` headers, so static CSP/global-header behavior still needs Vercel Preview verification.
- Production dev-editor check: `/__dev/lesson-example` was absent from `.vercel/output` and a matching POST to the production preview returned 404. The Vite middleware remains `apply: "serve"` only.
- Browser Console, actual cookie persistence in a browser, UI/audio/YouTube interactions, and visual mobile/desktop regression were not run; no browser binary or Vercel CLI is installed. No package was installed to obtain them.

## Remaining review items

- Confirm `CSP_REPORT_ONLY` is unset in Production and check that deployed SSR HTML has a unique nonce per response, matching CSP header and script/style attributes, and no CDN-cached HTML.
- Confirm Vercel static/function header behavior and TLS/HSTS on the actual deployment. Add `includeSubDomains` only after the full domain tree is HTTPS-ready.
- Review the module-global error capture in `src/lib/error-capture.ts`: concurrent SSR failures could cause misattributed diagnostic logs. No user-response data leak was demonstrated; this is not an ASVS L1/L2 finding.
- Reassess dependency remediation/SBOM process and Vercel resource-abuse limits as operational controls.

## ASVS re-audit status

| Requirement | Result | Evidence / note |
|---|---|---|
| V3.4.3 L2 | PASS in local production preview; Vercel still NEEDS REVIEW | `src/server.ts`, `src/lib/security-headers.ts`, `src/router.tsx`; unique nonce and script/header parity verified on 12 concurrent responses. Static rules need deployed Preview confirmation. |
| V3.3.1 L1 | Implemented; browser NEEDS REVIEW | Cookie builder and tests confirm `Secure`; browser cookie inspection pending. |
| V3.3.2 L2 | Implemented; browser NEEDS REVIEW | `SameSite=Lax`; browser inspection pending. |
| V3.3.3 L2 | Implemented; browser NEEDS REVIEW | `__Host-`, `Path=/`, no `Domain`; browser inspection pending. |
| V2.2.2 L1 | N/A | No production user-input mutation service. |
| V2.3.1 L1 | UX/business rule | Public lessons and client-side progress only. |
| V8.2.1 L1 | N/A | No role/permission-protected functionality. |
| V8.3.1 L1 | N/A | No server authorization boundary currently exists. |
| HSTS L1/L2 subdomain scope | NEEDS REVIEW | One-year HSTS configured; `includeSubDomains` awaits domain inventory. |
| V15.2.3 L2 | PASS in local production build/preview; Vercel still NEEDS REVIEW | Editor endpoint string is absent from `.vercel/output`; POST to `/__dev/lesson-example` returned 404. The Vite middleware uses `apply: "serve"`. |

This is a code-level hardening report, not an OWASP certification or a complete production ASVS attestation.
