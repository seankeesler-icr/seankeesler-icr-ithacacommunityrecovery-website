# Ithaca Community Recovery website

[Visit the public site](https://ithacacommunityrecovery.org/). Pelican builds the website from [permanent pages](content/pages/), [announcements and events](content/announcements/) and the [theme](theme/). Cloudflare serves it through the `icr-website` Worker.

## Getting started

First time editing the website? [Set up your local environment](docs/LOCAL-SETUP.md), then follow the [standard operating procedures](docs/sop/README.md).

| I want to… | Start here |
| --- | --- |
| Add or update a meeting | [Calendar instructions](docs/sop/add-meeting.md) · No local setup needed |
| Edit website content | [News and events](docs/sop/add-news-item.md) · [Pages and menus](docs/sop/add-page.md) · [Links](docs/sop/link-pages.md) · [Images](docs/sop/add-images.md) |
| Check or release an edit | [Preview locally](docs/sop/preview-changes.md) · [Publish changes](docs/sop/publish-changes.md) |
| Review visitor needs and open decisions | [Business requirements](docs/requirements/README.md) |
| Take over site maintenance | [Operations handoff](docs/HANDOFF.md) |

**Forms send real inquiries.** Avoid submitting test data to the live service.

## Technical guides

- [Cloudflare configuration, WordPress preview and rollback](docs/CLOUDFLARE.md)
- [Calendar integration and saved schedules](integrations/calendar/README.md)
- [Inquiry forms, Google Apps Script and newsletter signup](integrations/apps-script/README.md)
- [Search and sharing metadata](docs/METADATA.md)
- [Post fields and visibility dates](docs/POSTS.md)
- [Public URLs and redirects](docs/URLS.md)
- [Chill Challenge page and assets](docs/CHILL-CHALLENGE.md)
