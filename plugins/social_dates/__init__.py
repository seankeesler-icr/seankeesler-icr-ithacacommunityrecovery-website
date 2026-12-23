"""Use committed source dates for article:modified_time."""
from pathlib import Path
import subprocess

from pelican import signals


ROOT = Path(__file__).resolve().parents[2]


def modified_time(source, root=ROOT):
    def git(*args):
        return subprocess.check_output(
            ['git', *args], cwd=root, text=True, stderr=subprocess.DEVNULL
        ).strip()

    try:
        entry = git('log', '-1', '--format=%H %cI', '--', str(source))
        if not entry:
            return None
        commit, timestamp = entry.split()
        # Git treats a shallow clone's oldest commit as creating every file.
        shallow = root / git('rev-parse', '--git-path', 'shallow')
        if shallow.is_file() and commit in shallow.read_text().splitlines():
            return None
        return timestamp
    except (OSError, subprocess.CalledProcessError):
        return None


def configure(pelican):
    pelican.settings['JINJA_FILTERS']['git_modified'] = modified_time


def register():
    signals.initialized.connect(configure)
