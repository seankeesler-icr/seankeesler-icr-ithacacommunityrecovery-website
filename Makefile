PYTHON ?= .venv/bin/python
PORT ?= 8000
PELICAN = $(PYTHON) -m pelican
SERVE = $(PYTHON) -m http.server $(PORT) --bind 127.0.0.1 --directory output

.PHONY: html publish serve devserver clean
html:
	$(PELICAN) content -s pelicanconf.py

publish:
	$(PELICAN) content -s publishconf.py

serve: html
	$(SERVE)

# Start a fresh build process so edits to imported plugins take effect.
devserver:
	$(SERVE) & server=$$!; \
	trap 'kill $$server 2>/dev/null || true' EXIT; \
	$(PYTHON) -m watchfiles '$(PELICAN) content -s pelicanconf.py' content theme plugins pelicanconf.py publishconf.py requirements.txt

clean:
	$(PYTHON) -c "import shutil; shutil.rmtree('output', ignore_errors=True)"
