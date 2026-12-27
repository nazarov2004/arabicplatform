# Security

## Architecture

Muallimi Soniy is a public learning application. It currently has no user accounts, database, privileged role, or server-side storage of learner progress. Lesson content is public and progress, quiz scores, UI preferences, and correction drafts are stored in the browser. These browser values are not authoritative security decisions.

The lesson-example editor is a local-only file under `local/` and is not committed to GitHub. It is not a production API. Lesson audio is stored in `media/audio`, not in the public static folder. The build publishes it as public static files under `/clips/<clip id>.mp3` so that playback starts immediately; clip IDs hide the original file names but do not restrict access. Direct `/audio/*` requests are rejected. Do not add private or paid content behind client-side lesson locks; such access must be authorized by a trusted server layer.

## Content Security Policy

Production HTML is sent with an enforced, per-response CSP from `src/server.ts`. A fresh 256-bit nonce is generated using Web Crypto for every request and passed through Node's request-scoped `AsyncLocalStorage`; the nonce value is not stored as a process-global value. The router's `ssr.nonce` is used by TanStack Router for hydration/head/body scripts and the chart component's inline `<style>` element. HTML responses use `Cache-Control: private, no-store` so an HTML body and its nonce cannot be replayed from a shared cache.

The policy only allows same-origin scripts plus the per-response nonce. Inline event handlers are blocked. CSS style attributes are allowed through `style-src-attr 'unsafe-inline'` because the existing React UI uses dynamic `style={{...}}`; this exception does not apply to scripts. Inline style elements require the nonce. Google Fonts are allowed only from `fonts.googleapis.com` and `fonts.gstatic.com`; embedded lessons are allowed only from `www.youtube.com`. `youtube-nocookie.com` and external API connections are not currently used.

Development uses `Content-Security-Policy-Report-Only` by default. Production build preview and production enforce CSP by default. Set `CSP_REPORT_ONLY=true` only for a deliberate production observation window; remove it to restore enforcement. Review browser Console/Network CSP violations while exercising all features before tightening or changing the policy.

Static Vercel asset paths (`/assets`, `/audio`, `/books`, `/logo.png`, and `/robots.txt`) use a restrictive CSP without script permissions. SSR function responses set the dynamic nonce policy. The dynamic policy remains outside the global Vercel header rule so `CSP_REPORT_ONLY=true` can switch SSR HTML to report-only without a second enforced policy. Verify this precedence on every deployed Vercel environment.

## Cookies

The sidebar preference cookie is named `__Host-sidebar_state`. It contains only `true` or `false`, has a seven-day lifetime, `Path=/`, `Secure`, and `SameSite=Lax`, and has no `Domain` attribute. It is JavaScript-readable by design and is not an authentication or session cookie, so it must not contain secrets and does not use `HttpOnly`. The old `sidebar_state` cookie is expired when the preference is next written.

## HTTP and deployment requirements

Vercel response headers are configured in `vercel.json`; dynamic HTML CSP and HTTPS-only HSTS are added in `src/server.ts`. HSTS currently uses a one-year `max-age`. `includeSubDomains` and `preload` are intentionally not enabled until every subdomain is inventoried and confirmed HTTPS-ready.

Keep Vercel Production, Preview, and Development environment variables separate. Never expose secrets through `VITE_` variables. Do not enable production debug/editor routes. Verify headers and resource behavior on SSR HTML, static assets, 404s, and 500s after each deployment.

## Vulnerability reporting

Report suspected vulnerabilities privately to the repository maintainers using GitHub's private vulnerability reporting/security advisory channel when enabled. Include the affected deployment or commit, impact, and a safe reproduction. Do not publish secrets, personal data, or a working exploit in a public issue.

## Re-audit

Use OWASP ASVS 5.0.0 and assess only applicable controls. Re-check CSP nonce/header/body parity, cookie attributes, Vercel headers and caching, dependency status, and the production-only absence of development middleware. Do not claim ASVS L1/L2 conformance until all applicable code and deployment requirements have evidence.
