import json
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace
from unittest import TestCase
from xml.etree import ElementTree

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'plugins'))
from site_output import write_site_files


class SiteOutputTests(TestCase):
    def test_subdirectory_build_and_visibility(self):
        directory = TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        output = Path(directory.name)
        (output / 'theme').mkdir()
        (output / 'theme/style.css').write_text('main {}')
        (output / 'index.html').write_text('<main><h1>Home</h1></main>')
        for slug, markup in {
            'demo': '<meta name="robots" content="NOINDEX, follow"><main>Demo</main>',
            'future': '<main data-post-visible="false">Future</main>',
        }.items():
            (output / slug).mkdir()
            (output / slug / 'index.html').write_text(markup)

        base = 'https://example.org/site'
        settings = dict(SITEURL=base, PRODUCTION_URL=base, STYLE_VERSION='123', SITENAME='Test')
        write_site_files(SimpleNamespace(settings=settings, output_path=output))

        records = json.loads((output / 'search-index.json').read_text())
        self.assertEqual({r['url']: r['title'] for r in records},
                         {'/site/': 'Home', '/site/demo/': 'Test'})
        sitemap = ElementTree.parse(output / 'sitemap.xml')
        self.assertEqual([loc.text for loc in sitemap.findall('.//{*}loc')], [base + '/'])
        self.assertIn(base + '/sitemap.xml', (output / 'robots.txt').read_text())
        self.assertIn('/site/meetings/ /site/icr-new-meetings-page/ 301',
                      (output / '_redirects').read_text())
        self.assertEqual((output / 'theme/style-123.css').read_text(), 'main {}')
