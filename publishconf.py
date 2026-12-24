import os
from urllib.parse import urlparse
from pelicanconf import *

# Seasonal signage override. Remove to return to the default in pelicanconf.py.
if 'SIGNAGE_SNOW' not in os.environ:
    SIGNAGE_SNOW = True

# Preserve explicit subdirectory builds, such as the personal AWS preview.
_default_url = PRODUCTION_URL
PRODUCTION_URL = os.environ.get('SITE_BASE_URL', PRODUCTION_URL).rstrip('/')
parsed = urlparse(PRODUCTION_URL)
if parsed.scheme not in ('http', 'https') or not parsed.netloc or parsed.query or parsed.fragment:
    raise ValueError('SITE_BASE_URL must be an absolute HTTP(S) URL without a query or fragment')
# A single Worker serves both workers.dev and the apex preview. Navigation
# and static assets must stay on the current host, including the preview cookie.
if parsed.hostname and parsed.hostname.endswith('.workers.dev') and not parsed.path:
    PRODUCTION_URL = _default_url
SITEURL = '' if PRODUCTION_URL == _default_url else PRODUCTION_URL
RELATIVE_URLS = False
DELETE_OUTPUT_DIRECTORY = True
