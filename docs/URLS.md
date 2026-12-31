# Public URL inventory

This inventory compares links from the WordPress homepage, navigation and donation page on November 12, 2026, with their Pelican destinations. It covers 13 paths and the newsletter anchor.

| WordPress URL | Pelican destination |
|---|---|
| `/` | `/` |
| `/contact/` | unchanged |
| `/rentals/` | unchanged |
| `/resources/` | unchanged |
| `/volunteer/` | unchanged |
| `/donate/` | unchanged |
| `/code-of-conduct/` | unchanged |
| `/icr-new-meetings-page/` | unchanged |
| `/icr-aa-meetings/` | unchanged |
| `/icr-al-anon/` | unchanged |
| `/icr-other-meetings/` | unchanged |
| `/icr-board-directors/` | unchanged |
| `/planned-giving/` | unchanged |
| `/#subscribe` | retained anchor with direct link to the Zeffy newsletter form |

## Redirects and migration checks

Pelican generates permanent redirects for `/meetings/`, `/aa-meetings/`, `/al-anon/` and `/other-meetings/` in `output/_redirects`.

- Verify that `/?page_id=1913` redirects to `/icr-new-meetings-page/` on the public domain.
- Confirm the destination for `/?page_id=4777` (the WordPress meditation page) before redirecting it to `/icr-other-meetings/`.
- Compare the legacy WordPress page inventory against the current site to identify any public pages missed during migration.

The repository’s path redirects do not handle these query strings. Check for separate Cloudflare rules before adding redirects.

## Other public links

The main navigation and donation page link to `/chill-challenge-2027/`. Registration, participant donations and event FAQs are on the official event website.
