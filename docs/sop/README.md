# Website maintenance procedures

## Getting started

If this is your first time editing the website, [set up your local development environment](../LOCAL-SETUP.md) first. To [add a meeting](add-meeting.md), use the calendar application. No local setup is needed for calendar edits.

## Where files belong

Keep permanent pages in `content/pages/`. [Organize announcements and events by year](organize-announcements.md) in `content/announcements/YYYY/`, with their images in the same year’s `images/` folder.

## Procedures

Drafts for ICR editors and volunteers. See the [glossary](#glossary) for unfamiliar terms.

| Task | Where to start |
| --- | --- |
| [Add a news item or event](add-news-item.md) | A dated announcement for the homepage and News & events |
| [Add a meeting](add-meeting.md) | A meeting on the schedule, including recurring meetings |
| [Add a page and optional menu link](add-page.md) | Information that should stay available year-round |
| [Link pages in Markdown](link-pages.md) | A link within a page or post |
| [Prepare and add images](add-images.md) | A photograph, illustration or flyer |
| [Preview changes locally](preview-changes.md) | Check edits in a browser before publishing |
| [Publish changes](publish-changes.md) | Review, deployment and corrections |

## Before you edit

For a **meeting**, start with the [calendar procedure](add-meeting.md). Calendar records live outside this repository. If a meeting also needs promotion, create an announcement separately.

For a **website edit**, open a terminal in the project folder. Run `git status --short --branch`. If someone has work in progress, coordinate before switching branches. From a clean checkout, start a branch for the change. Choose a branch name that describes the edit.

For example:

```sh
git switch main
git pull --ff-only
git switch -c content/visitor-guide
```

Edit the Markdown source in the appropriate folder under `content/`. Pelican builds the website in `output/` and replaces those files on rebuild. Keep private drafts, personal information and credentials out of Git.

[Preview](preview-changes.md) before you [publish](publish-changes.md). The [requirements](../requirements/README.md) describe proposed outcomes and acceptance checks.

## Glossary

### Slug

The part of a web address that identifies a page. In `https://ithacacommunityrecovery.org/visitor-guide/`, the slug is `visitor-guide`.

Set it with `Slug: visitor-guide` at the top of the page. Use lowercase letters, numbers and hyphens. Each page needs a unique slug. Changing a published slug can break existing links.

### Metadata

Information about a page, such as its title, slug and publication date. Put each field on its own line at the top of the Markdown file. A blank line separates the fields from the body.

### Editing and publishing terms

| Term | Meaning |
| --- | --- |
| **Branch** | A separate line of work in Git. Editors can make changes on a branch without changing `main`, the branch used for publication. |
| **Build** | The process of turning page files, images and templates into a website. Running `make publish` builds the site on your computer. |
| **Commit** | A set of changes recorded in Git with a message describing the work. |
| **Deployment** | Publishing a build to a hosting service. Cloudflare hosts the live ICR website. |
| **Git** | The tool that tracks changes to project files. |
| **GitHub** | The service where contributors share the repository and review changes. |
| **Markdown** | A way to format plain text in `.md` files. For example, `## Parking` creates a section heading. |
| **Merge** | Combine changes from one branch with another, such as bringing an editor’s work into `main`. |
| **Pelican** | The software that builds the ICR website from Markdown files and templates. |
| **Preview** | A way to check changes before publishing. A local preview runs on your computer at an address such as `http://localhost:8000/`. |
| **Pull request** | A proposal on GitHub to review and merge changes from one branch into another. |
| **Push** | Send local commits to a remote repository, such as the project on GitHub. |
| **Repository** | The project files and their Git history. Often shortened to *repo*. |
| **Template** | A layout shared by pages. For example, `Template: post` selects the layout for news and events. |
