/**
 * Resolves a public/ static asset path safely against Vite's BASE_URL
 * so images and videos load cleanly whether deployed at `/` (Vercel, Netlify,
 * Cloudflare Pages) or under a subpath (GitHub Pages).
 */
export function resolveAssetUrl(path?: string): string | undefined {
  if (!path) return undefined;
  if (/^(https?:)?\/\//i.test(path) || path.startsWith('data:') || path.startsWith('blob:')) {
    return path;
  }
  const base = import.meta.env.BASE_URL || '/';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  return `${cleanBase}${cleanPath}`;
}
