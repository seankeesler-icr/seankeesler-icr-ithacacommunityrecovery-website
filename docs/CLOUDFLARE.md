# Cloudflare operations

For routine edits, follow [Publish website changes](sop/publish-changes.md). This guide covers the `icr-website` Worker, manual deployment and rollback.

## Public and legacy websites

Pelican is public. [Enable legacy preview](https://ithacacommunityrecovery.org/enable-legacy/) to view WordPress for seven days in this browser. [Return to Pelican](https://ithacacommunityrecovery.org/disable-legacy/) to clear the cookie. Anyone can use these links. **Forms send real inquiries.**

## Production configuration

**Leave `SITE_BASE_URL` unset for Cloudflare.** The default production URL in `pelicanconf.py` is `https://ithacacommunityrecovery.org`. The production settings in `publishconf.py` keep navigation and assets on the host the visitor opened. Canonical URLs and sitemap entries use the public domain.

`SITE_BASE_URL` is optional for deployments on another host or under a subdirectory. Use an absolute HTTP or HTTPS URL without a query or fragment. A root-level `workers.dev` override uses the same settings as the public domain for compatibility.

The [Wrangler configuration](../wrangler.jsonc) binds `output/` as `ASSETS` and runs the [routing script](../worker/index.mjs) first. The [site output plugin](../plugins/site_output/__init__.py) generates the search index, sitemap, robots.txt, redirects and fingerprinted stylesheet.

## Manual deployment

1. Confirm the checkout contains the revision you intend to publish. Run the [production checks](sop/publish-changes.md#procedure) through the search test. Stop if any check fails.
2. From the repository root, run `wrangler deploy` in an authenticated Wrangler environment. This publishes the Worker and the generated assets together.
3. Check the [public site](https://ithacacommunityrecovery.org/) and confirm the intended change is visible.

## Verify routing and roll back

Keep the Worker Route `ithacacommunityrecovery.org/*` over the proxied WordPress origin and retain the www redirect. Verify a fresh browser gets Pelican without a blanket noindex header. Legacy preview should show the banner and noindex. The workers.dev site always serves Pelican with noindex.

For rollback set `vars.PRIMARY_SITE` in [wrangler.jsonc](../wrangler.jsonc) to `wordpress` and redeploy. In this mode `/enable-preview/` selects Pelican and `/disable-preview/` restores WordPress. To bypass the Worker in an emergency, remove the apex route while retaining proxied WordPress DNS.
