from hashlib import sha256 as _sha256
from pathlib import Path as _Path

# A content hash prevents new page markup from loading an older cached layout.
STYLE_VERSION = _sha256((_Path(__file__).parent / 'theme/static/style.css').read_bytes()).hexdigest()[:12]

AUTHOR = 'Ithaca Community Recovery'
SITENAME = 'Ithaca Community Recovery'
SITEURL = ''
PRODUCTION_URL = 'https://ithacacommunityrecovery.org'
OUTPUT_PATH = 'output/'
PATH = 'content'
TIMEZONE = 'America/New_York'
DEFAULT_LANG = 'en'
THEME = 'theme'
PAGE_URL = '{slug}/'
PAGE_SAVE_AS = '{slug}/index.html'
DIRECT_TEMPLATES = ['index']
DEFAULT_PAGINATION = False
FEED_ALL_ATOM = CATEGORY_FEED_ATOM = TRANSLATION_FEED_ATOM = AUTHOR_FEED_ATOM = AUTHOR_FEED_RSS = None
CALENDAR_URL = 'https://ithaca-recovery.vercel.app/signage?view=day'
CALENDARS = {
    'all': {'label': 'All recovery groups', 'url': CALENDAR_URL},
    'aa': {'label': 'AA meetings', 'url': 'https://ithaca-recovery.vercel.app/signage?types=AA&view=day'},
    'al-anon': {'label': 'Al-Anon meetings', 'url': 'https://ithaca-recovery.vercel.app/signage?types=Al-Anon&view=day'},
    'other': {'label': 'Other recovery meetings', 'url': 'https://ithaca-recovery.vercel.app/signage?types=Other&view=day'},
}
# Only set verified, public Google Forms embed URLs. No credentials belong here.
FORMS = {'contact': '', 'rentals': 'https://docs.google.com/forms/d/e/1FAIpQLSfgLguEQGfOCY_FvsADG2GUuy9pPpQbxTwlKpnyoBN8E8-jmg/viewform?embedded=true', 'volunteer': '', 'subscribe': ''}
NAV = [('Meetings', 'icr-new-meetings-page/'), ('Visit 518', 'visit/'), ('Rentals', 'rentals/'), ('Chill Challenge', 'chill-challenge-2027/'), ('About', 'about/')]
NEWSLETTER_URL = 'https://www.zeffy.com/en-US/newsletter-form/subscribe-to-get-notified-about-new-events-17150?utm_source=website'
FOOTER_NAV = [('News & events', 'news/'), ('Contact', 'contact/'), ('Resources', 'resources/'), ('Volunteer', 'volunteer/'), ('Subscribe', NEWSLETTER_URL), ('Code of Conduct', 'code-of-conduct/'), ('Search', 'search/')]

# Public Apps Script web-app /exec URL; private routing stays in Script Properties.
INQUIRY_ENDPOINT = 'https://script.google.com/macros/s/AKfycby9srG3VktsSBABv4kFNqJKbr44AeoPqZuKU_TZ7G2VXNUDItaoLVTpIZ5kYdu-JMIWJg/exec'
INQUIRY_FORMS = {
    'contact': {'heading': 'How can we help?', 'button': 'Send message', 'message_required': True},
    'rentals': {'heading': 'Tell us about your gathering', 'button': 'Send rental inquiry', 'message_required': False},
    'volunteer': {'heading': 'Lend a hand at 518', 'button': 'Send volunteer inquiry', 'message_required': True},
}

# Fetch a fresh calendar snapshot during every build.
PLUGIN_PATHS = ['plugins']
PLUGINS = ['recovery_calendar', 'scheduled_posts']
CALENDAR_FEED_URL = 'https://ithaca-recovery.vercel.app/api/retrieve/meeting'
CALENDAR_WEEKS = 5
CALENDAR_TIMEOUT = 20

# Match the signed-out app's event details; fetch once per unique meeting ID.
CALENDAR_FETCH_DETAILS = True
