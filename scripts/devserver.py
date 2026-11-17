"""Serve Pelican output and rebuild all derived files when source files change."""
from pathlib import Path
from http.server import ThreadingHTTPServer
import argparse
import subprocess
import sys
import threading
import time
from serve import Handler

ROOT = Path(__file__).resolve().parents[1]

def source_state():
    paths = [ROOT / name for name in ('pelicanconf.py', 'publishconf.py', 'requirements.txt')]
    for directory in ('content', 'theme', 'plugins', 'scripts'):
        paths.extend((ROOT / directory).rglob('*'))
    state = {}
    for path in paths:
        if '__pycache__' in path.parts or path.suffix == '.pyc':
            continue
        try:
            if path.is_file():
                stat = path.stat()
                state[str(path)] = (stat.st_mtime_ns, stat.st_size)
        except FileNotFoundError:
            pass  # Editors can atomically replace a file during a scan.
    return state

def build():
    return subprocess.run([sys.executable, str(ROOT / 'scripts/build.py')], cwd=ROOT).returncode == 0

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=8000)
    args = parser.parse_args()
    # Check the port before making network requests for the initial build.
    try:
        server = ThreadingHTTPServer(('127.0.0.1', args.port), Handler)
    except OSError as error:
        parser.exit(1, f'Cannot serve on port {args.port}: {error}. Try make devserver PORT=8002\n')
    serving = False
    try:
        previous = source_state()
        if not build():
            return 1
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        serving = True
        print(f'Dev server: http://localhost:{args.port} — watching source files; Ctrl+C to stop.', flush=True)
        while True:
            time.sleep(0.5)
            current = source_state()
            if current == previous:
                continue
            time.sleep(0.4)  # Coalesce an editor's short sequence of file writes.
            previous = source_state()
            print('Source changed; rebuilding…', flush=True)
            if build():
                print('Rebuilt. Refresh the browser to see the changes.', flush=True)
            else:
                print('Build failed. Fix the error and save a source file to retry.', flush=True)
    except KeyboardInterrupt:
        print('\nStopping dev server.', flush=True)
    finally:
        if serving:
            server.shutdown()
        server.server_close()
    return 0

if __name__ == '__main__':
    raise SystemExit(main())
