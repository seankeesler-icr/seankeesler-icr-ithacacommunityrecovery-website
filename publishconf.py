import os
from urllib.parse import urlparse
from pelicanconf import *
# Override per deployment, e.g. https://sean.keesler.org/icr
PRODUCTION_URL = os.environ.get('SITE_BASE_URL', PRODUCTION_URL).rstrip('/')
parsed = urlparse(PRODUCTION_URL)
if parsed.scheme not in ('http', 'https') or not parsed.netloc or parsed.query or parsed.fragment:
    raise ValueError('SITE_BASE_URL must be an absolute HTTP(S) URL without a query or fragment')
SITEURL = PRODUCTION_URL
RELATIVE_URLS = False
DELETE_OUTPUT_DIRECTORY = True
