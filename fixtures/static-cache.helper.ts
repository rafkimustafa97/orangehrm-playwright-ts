import { type BrowserContext } from '@playwright/test';

interface CachedStaticAsset {
  status: number;
  contentType: string;
  body: Buffer;
}

const assetMemoryCache = new Map<string, CachedStaticAsset>();
const inFlightRequests = new Map<string, Promise<CachedStaticAsset | null>>();

export function isStaticAssetCacheDisabled(): boolean {
  const flag = process.env.DISABLE_STATIC_ASSET_CACHE?.trim().toLowerCase();
  return flag === 'true' || flag === '1';
}

/**
 * Preserves immutable OrangeHRM static build bundles (/web/dist/*, /web/images/*)
 * across ephemeral Playwright BrowserContexts within the same worker process—
 * mimicking standard browser HTTP caching while keeping 100% of HTML & API traffic live.
 * Set DISABLE_STATIC_ASSET_CACHE=true to bypass this cache completely.
 */
export async function attachStaticAssetCache(
  context: BrowserContext,
): Promise<void> {
  if (isStaticAssetCacheDisabled()) {
    return;
  }

  await context.route(/\/web\/(dist|images)\//, async (route) => {
    const request = route.request();
    if (request.method() !== 'GET') {
      await route.continue();
      return;
    }

    const url = request.url();
    const cached = assetMemoryCache.get(url);
    if (cached) {
      await route.fulfill({
        status: cached.status,
        contentType: cached.contentType,
        body: cached.body,
      });
      return;
    }

    let pending = inFlightRequests.get(url);
    if (!pending) {
      pending = (async (): Promise<CachedStaticAsset | null> => {
        try {
          const response = await route.fetch({ timeout: 90_000 });
          if (!response.ok()) {
            return null;
          }
          const body = await response.body();
          const contentType =
            response.headers()['content-type'] ?? 'application/octet-stream';
          const entry: CachedStaticAsset = {
            status: response.status(),
            contentType,
            body,
          };
          assetMemoryCache.set(url, entry);
          return entry;
        } catch {
          return null;
        } finally {
          inFlightRequests.delete(url);
        }
      })();
      inFlightRequests.set(url, pending);
    }

    const resolved = await pending;
    if (resolved) {
      await route.fulfill({
        status: resolved.status,
        contentType: resolved.contentType,
        body: resolved.body,
      });
    } else {
      await route.continue();
    }
  });
}
