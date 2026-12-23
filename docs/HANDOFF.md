# Handoff and remaining launch work

## Artwork and content

- Design uses cream, deep green, sage, and rust; live text, SVG interface icons, and responsive layouts.
- Homepage hero uses the user-supplied `theme/static/images/518-HOPE-Sign-CROPPED.png` as a full-width photo behind a dark green gradient, with white mission text and the meeting button. The treatment matches the Chill Challenge hero. The previous building illustration is retained as an unused asset. The header logo remains sourced from ICR’s public site.
- Verify board roster and planned giving copy before launch. Mission/history, public phone, parking rules, and resource links were sourced from https://ithacacommunityrecovery.org/. Confirm accessible entrance, room access, arrival instructions, and detailed parking directions with ICR; these have not been invented.
- Fonts are optional Google Fonts with local serif/sans fallbacks.

## Calendar

Calendar administrators maintain https://ithaca-recovery.vercel.app/; ICR must identify the responsible owner. Calendar pages fetch live public data directly from that API, checking on page load and tab return (paused while meeting details are open). The live API must continue supporting browser CORS. Pelican builds still generate the saved snapshot and no-JavaScript HTML lists. API failures fall back to that snapshot with a clear build timestamp; dates outside the saved range are marked unavailable. Keep scheduled rebuilds and deployment running to maintain the fallback. No runtime proxy is needed.

[Calendar integration instructions](../integrations/calendar/README.md) describe the hourly/manual GitHub Actions build workflow. It produces a static artifact; connect the actual host’s deployment step and push the workflow to the repository’s default branch to activate scheduled publication. Neither remote scheduling nor production deployment has been activated here. Failed calendar fetches abort the build, allowing deployment to preserve the previous successful site. Browser visual, keyboard, and mobile checks remain open.

Event details preserve Zoom room labels, recurrence summaries, filters, and direct event links. Both live and build-time data include attendee-facing Zoom links, IDs, passcodes, and invitations when provided. Descriptions remain empty in the source data. All 16 Python tests and both JavaScript suites pass; the November 17 production build succeeds. Browser visual checks remain unavailable. See the calendar integration notes for verification details.

## Forms and newsletter

Contact, Rentals, and Volunteer now have native, styled forms matching the verified header fields in ICR’s existing outreach log. The rental Google Form URL is retained as unused reference configuration; these three pages no longer render iframe forms or old-site inquiry links.

The prepared [Apps Script integration](../integrations/apps-script/README.md) routes to Info Requests, Rental Requests, and Volunteer Request. It adds server timestamps, preserves internal board fields, and sends notification email. No live Sheet modifications or test submissions were made. Deployment and recipients are still needed; submit buttons remain disabled with a phone fallback until configured.

Newsletter signup remains separate, pending confirmation of its mailing list, explicit consent, and delivery integration. Before launch, test each deployed inquiry form while signed out and verify the correct tab, one row, notification, and visitor confirmation.

## Verification and deployment

Builds and internal link validation are completed locally. Browser/keyboard/mobile visual checks and published form/calendar checks remain open. No production deployment or domain change was made. Configure redirects on the actual host: `_redirects` works on hosts supporting Netlify-style files; other hosts need equivalent rules. WordPress query aliases `?page_id=1913` and `?page_id=4777` need server-level query matching, not path-only redirect rules.

Configure forms, obtain final artwork, verify page inventory against the current CMS, and review content with ICR before switching production.

## SEO and social sharing checklist

The initial WordPress and Pelican comparison covered only the homepage and `/rentals/`. Both Pelican pages had descriptive titles and canonical links but shared one description. Check the full production build before marking site-wide items complete.

### Before launch

- [ ] Keep the Pelican titles. Run `make publish` with `SITE_BASE_URL` unset. Check every generated page for one canonical URL using `https://ithacacommunityrecovery.org` and the correct path. Check the sitemap for preview hosts and old `/icr/` paths. Repeat on the live domain after cutover.
- [ ] Preserve the homepage Bing verification tag (`msvalidate.01` = `19F3E5B7A34211595D2A88D42A85C7BD`). Confirm whether ICR uses Yandex and retain `yandex-verification` = `dab0e563a53e71bf` if active.
- [ ] Confirm that an ICR administrator can access the production property in Google Search Console. Identify and preserve the verification method through any DNS or hosting changes. Recheck access after cutover.
- [ ] Add linked `Organization` and `WebSite` JSON-LD. Include the legal name, alternate name ICR, canonical website, logo, address, phone, nonprofit status, and verified Facebook and Instagram profile URLs. Validate the generated markup and check that the public logo loads.
- [ ] Review robots preview directives for public pages. Preserve `noindex` on `/calendar-api-demo/` and confirm it stays out of the sitemap.

### Before or shortly after launch

- [ ] Give each public page a distinct meta description. Start with the suggested copy below and check the generated HTML for missing or duplicate descriptions.
- [ ] Restore Open Graph fields `og:title`, `og:description`, `og:url`, `og:site_name`, `og:locale`, `og:type`, `og:image`, `og:image:width`, `og:image:height`, and `og:image:type`. Add `twitter:card`. Test homepage and rental previews with absolute production image URLs and matching page titles, descriptions, and canonical URLs.
- [ ] Restore `WebPage` JSON-LD on each public page and link it to the site and organization. Validate representative pages from each template.

| Page | Suggested meta description |
| --- | --- |
| Home | Find addiction recovery meetings, community resources and welcoming meeting spaces at 518 West Seneca Street in Ithaca, NY. |
| Meetings | Find daily AA, Al-Anon and other recovery meetings at Ithaca Community Recovery, including meeting times, rooms and online options. |
| Rentals | Rent affordable, alcohol-free meeting and event space in downtown Ithaca, NY. |
| Volunteer | Volunteer with Ithaca Community Recovery and help support a welcoming space for the local recovery community. |
| Chill Challenge | Participate in Ithaca's annual New Year's Day polar plunge fundraiser supporting Ithaca Community Recovery. |

### Optional follow-up

- [ ] Consider `BreadcrumbList` and additional page-specific structured data where they reflect the site's navigation and visible content.

Skip WordPress generator metadata, plugin identification tags, and the old sitelinks search box `SearchAction`.
