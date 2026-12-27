import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import {
  buildContentSecurityPolicy,
  createCspNonce,
  shouldUseReportOnly,
} from "./lib/security-headers";
import { withCspNonce } from "./lib/csp-nonce-context.server";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function withSecurityHeaders(response: Response, nonce: string, isHttps: boolean): Response {
  const headers = new Headers(response.headers);
  headers.set("x-content-type-options", "nosniff");
  headers.set("x-frame-options", "DENY");
  headers.set("referrer-policy", "strict-origin-when-cross-origin");
  headers.set("permissions-policy", "camera=(), microphone=(), geolocation=()");
  const isHtml = (headers.get("content-type") ?? "").includes("text/html");
  const policy = buildContentSecurityPolicy(nonce, isHtml);
  const reportOnly = shouldUseReportOnly(import.meta.env.DEV, process.env["CSP_REPORT_ONLY"]);
  headers.set(reportOnly ? "content-security-policy-report-only" : "content-security-policy", policy);
  if (isHtml) {
    headers.set("cache-control", "private, no-store");
  }
  if (isHttps) headers.set("strict-transport-security", "max-age=31536000");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

// Hosting compresses every response at the edge. Never compress a body (gzip, brotli,
// CompressionStream) or set content-encoding here or in a server route: the body gets encoded
// twice and renders garbled.
export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    const nonce = createCspNonce();
    const requestUrl = new URL(request.url);
    const isHttps = requestUrl.protocol === "https:";
    if (requestUrl.pathname === "/audio" || requestUrl.pathname.startsWith("/audio/")) {
      return withSecurityHeaders(new Response("Not Found", {
        status: 404,
        headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
      }), nonce, isHttps);
    }
    try {
      const handler = await getServerEntry();
      const response = await withCspNonce(nonce, () => handler.fetch(request, env, ctx));
      return withSecurityHeaders(await normalizeCatastrophicSsrResponse(response), nonce, isHttps);
    } catch (error) {
      console.error(error);
      return withSecurityHeaders(new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      }), nonce, isHttps);
    }
  },
};
