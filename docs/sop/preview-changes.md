# Preview changes locally

If this is your first time working in this checkout, [set up your local environment](../LOCAL-SETUP.md) first.

## Run the preview

Open a terminal in the project folder. Each build needs internet access to refresh the meeting schedule.

1. Run `make devserver`. Wait for the first successful build before opening [localhost:8000](http://localhost:8000/).
2. Open the edited page by its [slug](README.md#slug). For example, `Slug: visit` becomes `http://localhost:8000/visit/`.
3. Save each edit, wait for the rebuild and refresh the browser. The page does not reload itself.
4. Stop the server with Ctrl+C before running another build in this checkout.

**Forms can send real inquiries.** Check labels and keyboard navigation without submitting. Use an isolated test endpoint for submission tests.

## Verify and troubleshoot

- Check the title, links, images, dates, menu and search results. Narrow the window and navigate by keyboard.
- If port 8000 is busy, run `make devserver PORT=8002` and open [localhost:8002](http://localhost:8002/).
- If an old page remains after a deletion or rename, stop the server and run `make publish` for a clean local build. Restart the preview. This command replaces generated files in `output/`.
- If a build fails, check the terminal before trusting the preview. A calendar service failure can block unrelated edits. Retry when the service returns.

Next, [publish the change](publish-changes.md). See [accessibility checks](../requirements/accessibility.md) and [calendar requirements](../requirements/calendar.md).
