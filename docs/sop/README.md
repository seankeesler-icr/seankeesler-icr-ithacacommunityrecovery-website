# Website maintenance procedures

Drafts for ICR editors and volunteers. Choose the task by what visitors should see.

| Task | Where to start |
| --- | --- |
| [Add a news item or event](add-news-item.md) | A dated announcement for the homepage and News & events |
| [Add a meeting](add-meeting.md) | A meeting on the schedule, including recurring meetings |
| [Add a page and optional menu link](add-page.md) | Information that should stay available year-round |
| [Link pages in Markdown](link-pages.md) | A link within a page or post |
| [Add images](add-images.md) | A photograph, illustration or flyer |
| [Preview changes](preview-changes.md) | Local setup and checks before review |
| [Publish changes](publish-changes.md) | Review, deployment and corrections |

## Before you edit

For a **meeting**, start with the [calendar procedure](add-meeting.md). Calendar records live outside this repository. If a meeting also needs promotion, create an announcement separately.

For a **website edit**, open a terminal in the project folder. Run `git status --short --branch`. If someone has work in progress, coordinate before switching branches. From a clean checkout, start a branch for the change. Choose a branch name that describes the edit. The example below uses `content/visitor-guide`.

```sh
git switch main
git pull --ff-only
git switch -c content/visitor-guide
```

Edit Markdown files in `content/pages/`. Pelican builds the website in `output/` and replaces those files on rebuild. Keep private drafts, personal information and credentials out of Git.

[Preview](preview-changes.md) before you [publish](publish-changes.md). The [requirements](../requirements/README.md) describe proposed outcomes and acceptance checks.
