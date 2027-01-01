from os import getenv as _getenv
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
PAGE_PATHS = ['pages', 'announcements']
ARTICLE_EXCLUDES = PAGE_PATHS.copy()
STATIC_PATHS = ['favicon.ico', 'images', 'wp-content/uploads']
# Publish only the image folders, keeping Markdown out of static assets.
_content = _Path(__file__).resolve().parent / PATH
STATIC_PATHS.extend(sorted(
    directory.relative_to(_content).as_posix()
    for directory in _content.glob('announcements/[0-9][0-9][0-9][0-9]/images')
    if directory.is_dir()
))
TIMEZONE = 'America/New_York'
DEFAULT_LANG = 'en'
THEME = 'theme'
PAGE_URL = '{slug}/'
PAGE_SAVE_AS = '{slug}/index.html'
DIRECT_TEMPLATES = ['index']
DEFAULT_PAGINATION = False
FEED_ALL_ATOM = CATEGORY_FEED_ATOM = TRANSLATION_FEED_ATOM = AUTHOR_FEED_ATOM = AUTHOR_FEED_RSS = None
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
PLUGINS = ['recovery_calendar', 'scheduled_posts', 'social_dates', 'site_output']
CALENDAR_FEED_URL = 'https://ithaca-recovery.vercel.app/api/retrieve/meeting'
CALENDAR_WEEKS = 5
CALENDAR_TIMEOUT = 20
# Always recover from the public site, including during preview builds.
CALENDAR_SNAPSHOT_URL = PRODUCTION_URL + '/calendar/meetings.json'
CALENDAR_SNAPSHOT_MAX_AGE_HOURS = 48

# Match the signed-out app's event details; fetch once per unique meeting ID.
CALENDAR_FETCH_DETAILS = True

# Seasonal signage setting shared by local and production builds. Override with SIGNAGE_SNOW=false.
SIGNAGE_SNOW = _getenv('SIGNAGE_SNOW', 'true').strip().lower() == 'true'

# Shared identity and social previews. Asset paths are relative to the site root.
ORGANIZATION = {
    'name': SITENAME,
    'alternateName': 'ICR',
    'telephone': '+1-607-216-8754',
    'nonprofitStatus': 'https://schema.org/Nonprofit501c3',
    'address': {
        '@type': 'PostalAddress',
        'streetAddress': '518 West Seneca Street',
        'addressLocality': 'Ithaca',
        'addressRegion': 'NY',
        'postalCode': '14850',
        'addressCountry': 'US',
    },
    'sameAs': [
        'https://www.facebook.com/ithacacommunityrecovery',
        'https://www.instagram.com/ithacacommunityrecovery/',
    ],
}
SEO = {
    'logo': 'theme/images/logo.webp',
    'home_description': 'Find addiction recovery meetings, community resources and welcoming meeting spaces at 518 West Seneca Street in Ithaca, NY.',
    'home_image': 'theme/images/518-HOPE-Sign-CROPPED.webp',
    'default_image': 'theme/images/518-HOPE-Sign-CROPPED.webp',
    'images': {
        'theme/images/518-HOPE-Sign-CROPPED.webp': {
            'width': 1208, 'height': 689, 'type': 'image/webp',
            'alt': 'The Hope, Healing, Recovery sign at 518 West Seneca Street',
        },
        'announcements/2027/images/chill-fundraising.webp': {'width': 1220, 'height': 240, 'type': 'image/webp'},
        'announcements/2026/images/alcathon-2026.webp': {'width': 1448, 'height': 1119, 'type': 'image/webp'},
        'wp-content/uploads/New_Chill_2024_Screensaver_art.webp': {'width': 2403, 'height': 1599, 'type': 'image/webp'},
        'wp-content/uploads/ICR_banner.webp': {'width': 750, 'height': 108, 'type': 'image/webp'},
        'wp-content/uploads/donate_heart.webp': {'width': 644, 'height': 364, 'type': 'image/webp'},
        'wp-content/uploads/Serenity-Room-Photo-cropped-background.webp': {'width': 1200, 'height': 521, 'type': 'image/webp'},
    },
    'locale': 'en_US',
    'twitter_card': 'summary_large_image',
    'robots': 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    'bing_verification': '19F3E5B7A34211595D2A88D42A85C7BD',
    'yandex_verification': 'dab0e563a53e71bf',
}
