"""Build Pelican and derive search, sitemap, and hosting redirects."""
from pathlib import Path
from html.parser import HTMLParser
import subprocess, sys, json
from xml.sax.saxutils import escape
from urllib.parse import urlparse
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
production='--production' in sys.argv
if production:
    from publishconf import PRODUCTION_URL, SITEURL, STYLE_VERSION
else:
    from pelicanconf import PRODUCTION_URL, SITEURL, STYLE_VERSION
prefix = urlparse(SITEURL).path.rstrip('/')
locations=[]
subprocess.run([sys.executable,'-m','pelican','content','-s','publishconf.py' if production else 'pelicanconf.py'],cwd=ROOT,check=True)
# Upload this fingerprinted asset with the generated HTML. A new filename
# keeps cached or partially updated style.css files from changing the layout.
style_path = ROOT / 'output/theme/style.css'
(style_path.parent / ('style-' + STYLE_VERSION + '.css')).write_bytes(style_path.read_bytes())
class Text(HTMLParser):
 indexable=True
 def __init__(self):super().__init__();self.parts=[];self.main=False;self.title=False;self.name='';self.visible=True;self.keywords=''
 def handle_starttag(self,t,a):
  if dict(a).get('data-post-visible')=='false':self.visible=False
  if t=='meta' and dict(a).get('name')=='robots':
   directives=dict(a).get('content','').lower().replace(',', ' ').split()
   if 'noindex' in directives:self.indexable=False
  if t=='body':self.keywords=dict(a).get('data-keywords','')
  if t=='main':self.main=True
  if t=='h1':self.title=True
 def handle_endtag(self,t):
  if t=='main':self.main=False
  if t=='h1':self.title=False
 def handle_data(self,d):
  if self.main:self.parts.append(d.strip())
  if self.title:self.name+=d
records=[]
for path in sorted((ROOT/'output').rglob('index.html')):
 p=Text();p.feed(path.read_text());url='/'+str(path.parent.relative_to(ROOT/'output'))+'/'
 if not p.visible:continue
 if url=='/./':url='/'
 if p.indexable:locations.append(PRODUCTION_URL+url)
 records.append(dict(title=p.name or 'Ithaca Community Recovery',url=prefix+url,keywords=p.keywords,text=' '.join(x for x in p.parts if x)))
(ROOT/'output/search-index.json').write_text(json.dumps(records))
(ROOT/'output/sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+escape(location)+'</loc></url>' for location in locations)+'</urlset>')
(ROOT/'output/robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: '+PRODUCTION_URL+'/sitemap.xml\n')
aliases = [('meetings','icr-new-meetings-page'),('aa-meetings','icr-aa-meetings'),('al-anon','icr-al-anon'),('other-meetings','icr-other-meetings')]
(ROOT/'output/_redirects').write_text(''.join(f'{prefix}/{old}/ {prefix}/{new}/ 301\n' for old,new in aliases))

print('Generated search index for',len(records),'pages and sitemap for',len(locations),'pages.')
