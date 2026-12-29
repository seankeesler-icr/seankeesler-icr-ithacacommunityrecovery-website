"""Generate search and hosting files from the rendered Pelican site."""
import json
from html.parser import HTMLParser
from pathlib import Path
from shutil import copyfile
from urllib.parse import urlparse
from xml.sax.saxutils import escape

from pelican import signals

ALIASES = {
    'meetings': 'icr-new-meetings-page',
    'aa-meetings': 'icr-aa-meetings',
    'al-anon': 'icr-al-anon',
    'other-meetings': 'icr-other-meetings',
}


class PageText(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts = []
        self.in_main = self.in_title = False
        self.title = self.keywords = ''
        self.visible = self.indexable = True

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get('data-post-visible') == 'false':
            self.visible = False
        if tag == 'meta' and attrs.get('name') == 'robots':
            directives = attrs.get('content', '').lower().replace(',', ' ').split()
            if 'noindex' in directives:
                self.indexable = False
        if tag == 'body':
            self.keywords = attrs.get('data-keywords', '')
        if tag == 'main':
            self.in_main = True
        if tag == 'h1':
            self.in_title = True

    def handle_endtag(self, tag):
        if tag == 'main':
            self.in_main = False
        if tag == 'h1':
            self.in_title = False

    def handle_data(self, data):
        if self.in_main and data.strip():
            self.parts.append(data.strip())
        if self.in_title:
            self.title += data


def write_site_files(pelican):
    settings = pelican.settings
    output = Path(pelican.output_path)
    prefix = urlparse(settings['SITEURL']).path.rstrip('/')
    origin = settings['PRODUCTION_URL']
    style = output / 'theme/style.css'
    copyfile(style, style.with_name(f"style-{settings['STYLE_VERSION']}.css"))

    records = []
    locations = []
    for path in sorted(output.rglob('index.html')):
        page = PageText()
        page.feed(path.read_text(encoding='utf-8'))
        page.close()
        if not page.visible:
            continue
        url = '/' + path.relative_to(output).as_posix().removesuffix('index.html')
        if page.indexable:
            locations.append(origin + url)
        records.append(dict(title=page.title or settings['SITENAME'], url=prefix + url,
                            keywords=page.keywords, text=' '.join(page.parts)))

    (output / 'search-index.json').write_text(json.dumps(records), encoding='utf-8')
    entries = ''.join(f'<url><loc>{escape(url)}</loc></url>' for url in locations)
    (output / 'sitemap.xml').write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        f'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{entries}</urlset>',
        encoding='utf-8')
    (output / 'robots.txt').write_text(
        f'User-agent: *\nAllow: /\nSitemap: {origin}/sitemap.xml\n', encoding='utf-8')
    (output / '_redirects').write_text(''.join(
        f'{prefix}/{old}/ {prefix}/{new}/ 301\n' for old, new in ALIASES.items()
    ), encoding='utf-8')


def register():
    signals.finalized.connect(write_site_files)
