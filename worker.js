/**
 * Peak View Windows — Cloudflare Worker
 * Canonical redirects, then static assets.
 *
 * Deploy:
 *   npx wrangler deploy
 */

// TEMPORARY public-site outage. To restore the site, revert the merge of PR #15
// (or delete OFFLINE_HOSTS, publicSiteOffline(), the early return in fetch(),
// netlify.toml and offline.html). The customer portal is a separate Worker.
const OFFLINE_HOSTS = new Set([
  'peakvieworegon.com',
  'www.peakvieworegon.com',
  'peak-view-windows.clancybooher.workers.dev',
]);

function publicSiteOffline() {
  return new Response(
    '<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Temporarily offline</title><p>Peak View Windows &amp; Doors is temporarily offline. Back soon.</p></html>',
    {
      status: 503,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Retry-After': '172800',
        'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex',
      },
    },
  );
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (OFFLINE_HOSTS.has(url.hostname)) return publicSiteOffline();

    const scheme = (() => {
      const visitor = request.headers.get('cf-visitor');
      if (visitor) {
        try { return JSON.parse(visitor).scheme; } catch { /* ignore */ }
      }
      return request.headers.get('x-forwarded-proto') || url.protocol.replace(':','');
    })();
    if (scheme === 'http') {
      url.protocol = 'https:';
      return Response.redirect(url.toString(), 301);
    }

    if (url.hostname === 'www.peakvieworegon.com') {
      return Response.redirect('https://peakvieworegon.com' + url.pathname + url.search, 301);
    }

    if (url.pathname === '/index.html') {
      return Response.redirect('https://' + url.hostname + '/' + url.search, 301);
    }

    if (url.pathname.endsWith('.html') && url.pathname !== '/404.html') {
      const pretty = url.pathname.slice(0, -5);
      return Response.redirect('https://' + url.hostname + pretty + url.search, 301);
    }

    return env.ASSETS.fetch(request);
  },
};
