/**
 * Static export mode (Cloudflare Pages): server-side cookies are unavailable,
 * so all prerendered pages are publicly viewable at build time.
 */
export async function canViewPath(_path: string): Promise<boolean> {
  return true;
}
