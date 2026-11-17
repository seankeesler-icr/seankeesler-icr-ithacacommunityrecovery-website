PYTHON ?= .venv/bin/python
PORT ?= 8000
.PHONY: html publish serve devserver clean
html:
	$(PYTHON) scripts/build.py
publish:
	$(PYTHON) scripts/build.py --production
serve: html
	$(PYTHON) scripts/serve.py --port $(PORT)
devserver:
	$(PYTHON) scripts/devserver.py --port $(PORT)
clean:
	$(PYTHON) -c "import shutil; shutil.rmtree('output', ignore_errors=True)"
