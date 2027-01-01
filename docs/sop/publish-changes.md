# Publish website changes

Use this procedure for repository edits. [Meeting records](add-meeting.md) follow a separate process.

## Before you start

You need a reviewed local preview, GitHub access and a maintainer who can confirm the Cloudflare deployment. Confirm the production Worker builds from `main` before relying on automatic publication.

## Procedure

1. Stop the preview server. From the project folder, run the production checks with Node.js and the project’s Python environment.

```sh
node scripts/test-preview.mjs
make publish
node scripts/test-search.cjs
```

2. Stop if a check fails. **`make publish` builds locally.** It does not change the live site.
3. Review your changes. Stage only the intended files, including any new images or menu changes. Check for private details and temporary dates. Use your own file paths with `git add`.

For example:

```sh
git status --short --branch
git diff
git add content/pages/visitor-guide.md
git diff --cached
git diff --cached --check
```

4. Write a commit message describing your change, then check the remote used by `main`. If the remote name is blank or unfamiliar, confirm it with a maintainer before pushing.

For example:

```sh
git commit -m "Add a visitor guide for 518"
git config branch.main.remote
```

Push your current editing branch to that remote.

```sh
git push -u "$(git config branch.main.remote)" HEAD
```

5. Open a GitHub pull request into `main`. Include the changed URLs and checks performed. Ask the content owner to review. Merge when approved.
6. Check the [GitHub build](../../.github/workflows/calendar-build.yml) and the **icr-website** Worker’s build history in Cloudflare. Match the deployment to the merged commit. GitHub runs tests and saves an artifact. Cloudflare builds and deploys separately.

## Verify and troubleshoot

Open [the public site](https://ithacacommunityrecovery.org/) in a private window. Check the changed page, inbound links and any listing or menu entry. If Cloudflare reports a failure, read the first build error and confirm the previous version remains available. If an edit is wrong, correct it or revert the pull request, then check the replacement deployment.

A **Calendar fallback** warning means the build used the [published schedule](../../integrations/calendar/README.md#build-fallback). Check the retrieval time and covered dates in the log. After recovery, rebuild to refresh the saved schedule. If neither source is usable, leave the previous deployment in place.

## Daily updates

[Daily website deployment](../../.github/workflows/daily-build-deploy.yml) requests a Cloudflare build at 12:15 a.m. Ithaca time. It requires GitHub Actions and the `CLOUDFLARE_DEPLOY_HOOK` secret. A successful request alone does not confirm publication.

If a scheduled announcement has not changed, check its dates and both build histories. An authorized maintainer can use **Actions → Daily website deployment → Run workflow** on `main` to request another deployment. Running **Build website and calendar** only creates a test build and artifact.

See [deployment and rollback](../CLOUDFLARE.md#manual-deployment) and [announcement requirements](../requirements/announcements.md).
