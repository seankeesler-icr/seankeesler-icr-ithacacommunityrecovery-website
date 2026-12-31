# Set up a local development environment

Complete these steps once per project checkout on macOS or Linux.

## Before you start

Install Git, Python 3 with virtual environment support and Make. The project tests use Python 3.12 and Node.js 22. Builds need internet access to retrieve the meeting schedule.

## One-time setup

Open a terminal in the project folder, where the Makefile and `requirements.txt` are located. Create the Python environment and install dependencies. Repeat the second command when `requirements.txt` changes.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
```

## Verify setup

Run `.venv/bin/python -m pelican --version`. If the command prints a version number, continue to [Preview changes locally](sop/preview-changes.md).

If the command fails, check that you’re in the project folder and that both setup commands completed without errors.
