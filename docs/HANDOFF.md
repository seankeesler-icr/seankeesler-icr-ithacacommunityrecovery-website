# Website operations handoff

Cloudflare serves the Pelican site at [ithacacommunityrecovery.org](https://ithacacommunityrecovery.org/). Start with the [maintenance procedures](sop/README.md) for content changes and the [requirements index](requirements/README.md) for open decisions.

## Publishing and recovery

- The [Worker configuration](../wrangler.jsonc) sets `PRIMARY_SITE` to `pelican`. The [routing script](../worker/index.mjs) supports a seven-day WordPress preview in the visitor’s browser. Keep the WordPress origin available for preview, administration, missing uploads and rollback.
- The [GitHub build](../.github/workflows/calendar-build.yml) tests pushes to `main` and manual runs. It saves an artifact. The [daily workflow](../.github/workflows/daily-build-deploy.yml) requests a Cloudflare build at 12:15 a.m. Ithaca time. Check Cloudflare’s deployment history and the public site to confirm publication.
- If a scheduled post or calendar update is missing, follow [Publish website changes](sop/publish-changes.md). If the live calendar fails, the build tries the [published schedule](../integrations/calendar/README.md#build-fallback). Check its original timestamp in the build log. Publication stops if neither source is usable.
- After routing changes, check the public site in a private window, test the [WordPress preview](CLOUDFLARE.md#public-and-legacy-websites) and exit it. See [routing checks and rollback](CLOUDFLARE.md#verify-routing-and-roll-back) for recovery steps.
- Review the [URL inventory](URLS.md) for redirects and unresolved WordPress links.

## Meetings and signage

The rental agent currently manages the [ICR calendar](https://ithaca-recovery.vercel.app/). Follow [Add a meeting](sop/add-meeting.md) to change a listing.

The browser requests meetings directly from the calendar service. If live requests fail, the calendar can display the saved schedule from the last successful deployment. Check the dates it covers. A missing date range does not mean there are no meetings.

The Zoom Rooms PC at 518 displays `/signage-weekly/`. Check today and the next six days in Ithaca time. Verify in-person and hybrid meetings appear and online-only meetings and joining details stay off the display.

See [calendar troubleshooting and tests](../integrations/calendar/README.md) and [signage requirements](requirements/signage.md).

## Inquiries and newsletter

**Public forms send real inquiries.** Contact, Rentals and Volunteer use [Google Apps Script](../integrations/apps-script/README.md). The script saves a row in the outreach log before it emails the assigned team. A receipt confirms the saved row. Check column J for pending or failed notifications and follow up from the log.

After an integration change, coordinate delivery tests with recipients. Verify each form writes one row to the correct tab and sends one notification. Keep personal details and recipient addresses out of Git.

Newsletter signup opens Zeffy. Check the destination and consent wording with the mailing list owner when the signup link changes.

## Content and accessibility checks

- Confirm the board roster, planned giving copy, resource links, parking rules, entrances and room access with ICR. The original migration drew on the WordPress site. Verify current facts with the responsible team.
- Check keyboard navigation, mobile layouts, meeting filters, form labels and the phone alternative. See [accessibility checks](requirements/accessibility.md).
- The homepage uses `theme/static/images/518-HOPE-Sign-CROPPED.webp`. Check text contrast when replacing it. Keep [previously shared image paths](METADATA.md) available.

## Search and social sharing checks

Run `make publish` with `SITE_BASE_URL` unset. Compare the generated pages with the public site after deployment.

- Check page titles, distinct descriptions and one canonical URL per page on `https://ithacacommunityrecovery.org`. Check the sitemap for preview hosts, obsolete `/icr/` paths and excluded pages such as `/calendar-api-demo/` and `/signage-weekly/`.
- Validate the linked Organization, WebSite and WebPage data in [structured-data.html](../theme/templates/structured-data.html). Confirm the name, address, phone, nonprofit status, logo and social profiles with ICR.
- Test homepage and rental link previews. Check Open Graph and Twitter card metadata, image dimensions and public image URLs against [the metadata settings](METADATA.md).
- After DNS or hosting changes, confirm ICR retains Google Search Console access. Preserve the Bing verification tag and confirm whether ICR still uses Yandex before changing verification values in [pelicanconf.py](../pelicanconf.py).
