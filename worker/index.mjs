// Temporary public preview switch, not an access control mechanism.
// Use a Worker Route over the existing WordPress DNS record, never a Custom Domain.
const host = 'ithacacommunityrecovery.org';
const cookie = '__Host-icr-preview';
const banner = '<aside style="background:#ffda83;color:#102e26;text-align:center;padding:.6em">' +
  '<strong>Preview mode</strong> · Forms send real inquiries. ' +
  '<a href="/disable-preview/" style="color:inherit">Return to the existing website</a></aside>';

function toggle(enabled) {
  return new Response(null, {status: 303, headers: {
    'Location': 'https://' + host + '/',
    'Set-Cookie': cookie + '=' + (enabled ? '1' : '') +
      '; Path=/; Max-Age=' + (enabled ? 604800 : 0) + '; Secure; HttpOnly; SameSite=Lax',
    'Cache-Control': 'private, no-store',
    'X-Robots-Tag': 'noindex, nofollow'
  }});
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const production = url.hostname === host;
    if (production) {
      if (request.method === 'GET' && url.protocol === 'https:') {
        const path = url.pathname.replace(/\/$/, '');
        if (path === '/enable-preview') return toggle(true);
        if (path === '/disable-preview') return toggle(false);
      }
      const preview = (request.headers.get('Cookie') || '').split(';')
        .some(value => value.trim() === cookie + '=1');
      // Leave WordPress requests, including admin sessions and form posts, intact.
      if (!preview || !['GET', 'HEAD'].includes(request.method) ||
          /^\/(wp-admin|wp-login\.php|wp-json|wp-includes|wp-cron\.php)(\/|$)/.test(url.pathname)) {
        return fetch(request);
      }
    } else if (url.hostname === 'www.' + host) {
      return fetch(request);
    }

    // The workers.dev deployment always previews the static site.
    const assetRequest = new Request(request);
    assetRequest.headers.delete('Cookie');
    assetRequest.headers.delete('Authorization');
    const response = await env.ASSETS.fetch(assetRequest);
    const result = new Response(response.body, response);
    result.headers.set('X-Robots-Tag', 'noindex, nofollow');
    if (!production) return result;

    result.headers.set('Cache-Control', 'private, no-store');
    result.headers.append('Vary', 'Cookie');
    if (request.method === 'GET' && result.headers.get('Content-Type')?.includes('text/html')) {
      // Signage has no site wrapper, so its full-screen layout stays unchanged.
      return new HTMLRewriter().on('.site-wrap', {
        element(el) { el.before(banner, {html: true}); }
      }).transform(result);
    }
    return result;
  }
};
