# Public URL inventory

Inventory from the existing homepage/navigation and donation page, November 12, 2026. Thirteen existing public paths are retained (newsletter was a homepage anchor). New pages add visit, about, search, and a dedicated signup path.

| Existing | Replacement |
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

Friendly aliases `/meetings/`, `/aa-meetings/`, `/al-anon/`, `/other-meetings/` have permanent redirect rules generated in `_redirects`. Host must additionally redirect `/?page_id=1913` to `/icr-new-meetings-page/`; investigate `/?page_id=4777` (legacy meditation page) before mapping it to `/icr-other-meetings/`. Compare the legacy WordPress page inventory against the current site to identify any public pages missed during migration.

The new `/chill-challenge-2027/` overview is linked from the main navigation and donation page. Registration, participant donations, and event FAQ links lead to the existing official event website.
