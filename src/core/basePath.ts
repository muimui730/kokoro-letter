export function getBasePath(): string {
  const metaEnv = (import.meta as unknown as { env?: { BASE_URL?: string } }).env;
  const raw =
    metaEnv?.BASE_URL ??
    (typeof process !== 'undefined' ? process.env?.VITE_BASE_PATH : undefined) ??
    '/';
  return raw.replace(/\/$/, '');
}

export function withBase(routeOrAssetPath: string): string {
  const base = getBasePath();
  if (routeOrAssetPath === '/') {
    return base ? `${base}/` : '/';
  }
  const normalized = routeOrAssetPath.startsWith('/') ? routeOrAssetPath : `/${routeOrAssetPath}`;
  return `${base}${normalized}`;
}
