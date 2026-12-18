import { AsyncLocalStorage } from "node:async_hooks";

const cspNonceContext = new AsyncLocalStorage<string>();

export function withCspNonce<T>(nonce: string, callback: () => T): T {
  return cspNonceContext.run(nonce, callback);
}

export function getCspNonce(): string | undefined {
  return cspNonceContext.getStore();
}
