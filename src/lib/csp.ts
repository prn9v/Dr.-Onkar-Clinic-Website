/**
 * What the browser may load. Google appears only for the map and the pictures of reviewers, both after a tap.
 *
 * Pages for booking and the admin are built for each request, so their scripts carry a one-time nonce. The other pages are
 * cached for speed, where a nonce is impossible: Next.js puts inline scripts into them, so those need 'unsafe-inline'.
 * They contain no personal data and no text that a visitor has typed.
 */
export function contentSecurityPolicy(nonce?: string, isDev = process.env.NODE_ENV === "development") {
  return [
    "default-src 'self'",
    `script-src 'self' ${nonce ? `'nonce-${nonce}' 'strict-dynamic'` : "'unsafe-inline'"}${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://*.googleusercontent.com",
    "font-src 'self'",
    `connect-src 'self'${isDev ? " ws:" : ""}`,
    "media-src 'self'",
    "frame-src https://www.google.com",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}
