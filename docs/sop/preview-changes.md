# Set up a local development environment

Run these commands from the project folder on macOS or Linux. If you’ve already set up this checkout, skip to [Preview changes](#preview-changes).

## Before you start

Install Git, Python 3 with virtual environment support and Make. The project tests use Python 3.12 and Node.js 22. Builds need internet access to retrieve the meeting schedule.

## One-time setup

Create the Python environment and install dependencies. Repeat the second command when `requirements.txt` changes.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
```

## Preview changes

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
