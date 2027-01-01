// Use a Worker Route over the existing WordPress DNS record, never a Custom Domain.
const host = 'ithacacommunityrecovery.org';
const previewCookie = '__Host-icr-preview';
const legacyCookie = '__Host-icr-legacy';

// Serve previously shared image URLs from the current WebP assets.
export const imageAliases = new Map([
  ['/images/alcathon-2026.webp', '/announcements/2026/images/alcathon-2026.webp'],
  ['/images/alcathon-fireworks.webp', '/announcements/2026/images/alcathon-fireworks.webp'],
  ['/theme/images/chill-challenge/celebrate.webp', '/announcements/2027/images/chill-celebrate.webp'],
  ['/theme/images/chill-challenge/chill-hero.webp', '/announcements/2027/images/chill-hero.webp'],
  ['/theme/images/chill-challenge/community.webp', '/announcements/2027/images/chill-community.webp'],
  ['/theme/images/chill-challenge/dip.webp', '/announcements/2027/images/chill-dip.webp'],
  ['/theme/images/chill-challenge/fundraising.webp', '/announcements/2027/images/chill-fundraising.webp'],
  ['/images/alcathon-2026.jpg', '/announcements/2026/images/alcathon-2026.webp'],
  ['/images/alcathon-fireworks.jpg', '/announcements/2026/images/alcathon-fireworks.webp'],
  ['/wp-content/uploads/518-HOPE-Sign-CROPPED.png', '/theme/images/518-HOPE-Sign-CROPPED.webp'],
  ['/wp-content/uploads/ICC_desk_header_2017.jpg', '/announcements/2027/images/chill-fundraising.webp'],
  ['/wp-content/uploads/ICR_banner.jpg', '/wp-content/uploads/ICR_banner.webp'],
  ['/wp-content/uploads/New_Chill_2024_Screensaver_art.jpg', '/wp-content/uploads/New_Chill_2024_Screensaver_art.webp'],
  ['/wp-content/uploads/Serenity-Room-Photo-cropped-background.jpg', '/wp-content/uploads/Serenity-Room-Photo-cropped-background.webp'],
  ['/wp-content/uploads/donate_heart.png', '/wp-content/uploads/donate_heart.webp'],
  ['/theme/images/518-HOPE-Sign-CROPPED.png', '/theme/images/518-HOPE-Sign-CROPPED.webp'],
  ['/theme/images/chill-challenge/celebrate.jpg', '/announcements/2027/images/chill-celebrate.webp'],
  ['/theme/images/chill-challenge/chill-hero.jpg', '/announcements/2027/images/chill-hero.webp'],
  ['/theme/images/chill-challenge/community.jpg', '/announcements/2027/images/chill-community.webp'],
  ['/theme/images/chill-challenge/dip.jpg', '/announcements/2027/images/chill-dip.webp'],
  ['/theme/images/chill-challenge/fundraising.jpg', '/announcements/2027/images/chill-fundraising.webp'],
  ['/theme/images/history/childrens-home-1909.jpg', '/theme/images/history/childrens-home-1909.webp'],
  ['/theme/images/history/childrens-home-1930s.jpg', '/theme/images/history/childrens-home-1930s.webp'],
  ['/theme/images/logo.jpg', '/theme/images/logo.webp'],
  ['/theme/images/meetings-qr.png', '/theme/images/meetings-qr.webp'],
  ['/theme/images/visit/front.jpg', '/theme/images/visit/front.webp'],
  ['/theme/images/visit/rear.jpg', '/theme/images/visit/rear.webp'],
]);

function toggle(cookie, enabled) {
  return new Response(null, {status: 303, headers: {
    'Location': 'https://' + host + '/',
    'Set-Cookie': cookie + '=' + (enabled ? '1' : '') +
      '; Path=/; Max-Age=' + (enabled ? 604800 : 0) + '; Secure; HttpOnly; SameSite=Lax',
    'Cache-Control': 'private, no-store',
    'X-Robots-Tag': 'noindex, nofollow'
  }});
}

function alternate(response, request, legacy) {
  const result = new Response(response.body, response);
  result.headers.set('X-Robots-Tag', 'noindex, nofollow');
  result.headers.set('Cache-Control', 'private, no-store');
  result.headers.append('Vary', 'Cookie');
  if (request.method !== 'GET' || !result.headers.get('Content-Type')?.includes('text/html')) return result;
  const label = legacy ? 'Legacy website preview' : 'Preview mode';
  const exit = legacy ? '/disable-legacy/' : '/disable-preview/';
  const banner = '<aside style="background:#ffda83;color:#102e26;text-align:center;padding:.6em">' +
    '<strong>' + label + '</strong> · Forms send real inquiries. ' +
    '<a href="' + exit + '" style="color:inherit">Return to the public website</a></aside>';
  return new HTMLRewriter().on(legacy ? 'body' : '.site-wrap', {
    element(el) { legacy ? el.prepend(banner, {html: true}) : el.before(banner, {html: true}); }
  }).transform(result);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const production = url.hostname === host;
    const live = env.PRIMARY_SITE === 'pelican';
    if (url.hostname === 'www.' + host) {
      url.hostname = host;
      url.protocol = 'https:';
      return Response.redirect(url.href, 308);
    }
    if (production) {
      const path = url.pathname.replace(/\/$/, '');
      if (request.method === 'GET' && url.protocol === 'https:') {
        if (path === '/disable-legacy') return toggle(legacyCookie, false);
        if (path === '/disable-preview') return toggle(previewCookie, false);
        if (path === '/enable-legacy' && live) return toggle(legacyCookie, true);
        if (path === '/enable-preview') return live ? toggle(legacyCookie, false) : toggle(previewCookie, true);
      }
      // Keep administrative endpoints and origin form submissions intact.
      if (!['GET', 'HEAD'].includes(request.method) ||
          /^\/(wp-admin|wp-login\.php|wp-json|wp-includes|wp-cron\.php|wp-content\/(?!uploads(?:\/|$))[^/]+)(\/|$)/.test(url.pathname)) {
        return fetch(request);
      }
      const cookie = live ? legacyCookie : previewCookie;
      const switched = (request.headers.get('Cookie') || '').split(';')
        .some(value => value.trim() === cookie + '=1');
      if (live && switched) return alternate(await fetch(request), request, true);
      if (!live && !switched) return fetch(request);
    }

    const alias = imageAliases.get(url.pathname);
    const assetRequest = alias && ['GET', 'HEAD'].includes(request.method)
      ? new Request(url.origin + alias + url.search, request)
      : new Request(request);
    assetRequest.headers.delete('Cookie');
    assetRequest.headers.delete('Authorization');
    const response = await env.ASSETS.fetch(assetRequest);
    if (!production) {
      const result = new Response(response.body, response);
      result.headers.set('X-Robots-Tag', 'noindex, nofollow');
      return result;
    }
    if (!live) return alternate(response, request, false);
    if (response.status === 404 && url.pathname.startsWith('/wp-content/uploads/')) return fetch(request);
    const result = new Response(response.body, response);
    result.headers.append('Vary', 'Cookie');
    if (result.headers.get('Content-Type')?.includes('text/html')) {
      result.headers.set('Cache-Control', 'private, no-store');
    }
    return result;
  }
};
