"""Fetch a validated calendar snapshot once per Pelican build."""
from datetime import date, datetime, timedelta, timezone
from calendar import monthrange
from pathlib import Path
from urllib.parse import urlencode, urlparse, quote
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError
from http.client import IncompleteRead, RemoteDisconnected
from time import sleep
import logging
from zoneinfo import ZoneInfo
import json
from concurrent.futures import ThreadPoolExecutor
from pelican import signals

ZONE = ZoneInfo('America/New_York')
TYPES = {'all': None, 'aa': 'AA', 'al-anon': 'Al-Anon', 'other': 'Other'}
FIELDS = ('mid', 'title', 'startDateTime', 'endDateTime', 'calType', 'modeType', 'room', 'zoomRoom')
PUBLIC_DETAILS = ('description', 'zoomLink', 'zid', 'zoomPasscode', 'zoomInvitation')

def fetch_json(request, timeout):
    """Retry complete reads of public GET responses after transient failures."""
    for attempt in range(3):
        try:
            with urlopen(request, timeout=timeout) as response:
                return json.load(response)
        except HTTPError as error:
            error.close()
            if error.code not in (408, 429, 500, 502, 503, 504):
                raise
            failure = error
        except (TimeoutError, URLError, ConnectionError, IncompleteRead, RemoteDisconnected) as error:
            failure = error
        if attempt == 2:
            raise RuntimeError('Calendar request failed after 3 attempts: ' + request.full_url) from failure
        delay = 2 ** attempt
        logging.getLogger(__name__).warning(
            'Calendar request interrupted (%s); retrying in %ss: %s',
            type(failure).__name__, delay, request.full_url)
        sleep(delay)


def fetch_detail(base, mid, timeout):
    request = Request(base.rstrip('/') + '/' + quote(mid, safe=''), headers={'Accept': 'application/json'})
    data = fetch_json(request, timeout)
    if not isinstance(data, dict) or data.get('mid') != mid:
        raise ValueError('Invalid public meeting detail')
    return data

def recurrence_label(raw):
    if not raw.get('isRecurring'):
        return 'One-time meeting'
    pattern = raw.get('recurrencePattern') or {}
    unit = {'daily':'day', 'weekly':'week', 'monthly':'month', 'yearly':'year'}.get(pattern.get('type'))
    if not unit:
        return 'Recurring meeting'
    interval = pattern.get('interval') or 1
    text = 'Repeats every ' + (unit if interval == 1 else str(interval) + ' ' + unit + 's')
    days = pattern.get('daysOfWeek') or []
    if pattern.get('type') == 'weekly' and days:
        text += ' on ' + ', '.join(str(day) for day in days)
    if pattern.get('endDate'):
        text += '; ends ' + str(pattern['endDate'])[:10]
    elif pattern.get('numberOfOccurrences'):
        text += '; ' + str(pattern['numberOfOccurrences']) + ' occurrences'
    return text


def instant(value):
    if not isinstance(value, str):
        raise ValueError('Invalid meeting timestamp')
    result = datetime.fromisoformat(value.replace('Z', '+00:00'))
    if result.tzinfo is None:
        raise ValueError('Meeting timestamps must include a timezone')
    return result

def fetch_week(base, start, timeout):
    params = urlencode({'startDate': start.isoformat()})
    request = Request(base.rstrip('/') + '/week?' + params, headers={'Accept': 'application/json'})
    data = fetch_json(request, timeout)
    if not isinstance(data, list):
        raise ValueError('Calendar feed must return an array')
    return data

def normalize(records, *, published=False):
    unique = {}
    for raw in records:
        if not isinstance(raw, dict) or not isinstance(raw.get('title'), str) or not raw['title'].strip():
            raise ValueError('Invalid meeting title')
        start, end = instant(raw.get('startDateTime')), instant(raw.get('endDateTime'))
        if end <= start or not isinstance(raw.get('calType'), list) or not all(isinstance(v, str) for v in raw['calType']):
            raise ValueError('Invalid meeting interval or categories')
        item = {key: raw.get(key, '') for key in FIELDS}
        for key in ('mid', 'modeType', 'room', 'zoomRoom'):
            if not isinstance(item[key], str):
                raise ValueError('Invalid meeting ' + key)
        # zoomRoom is a label, not a URL. Preserve it independently.
        for key in PUBLIC_DETAILS:
            value = raw.get(key) or ''
            if not isinstance(value, str):
                raise ValueError('Invalid public detail ' + key)
            item[key] = value
        if urlparse(item['zoomLink']).scheme != 'https' or not urlparse(item['zoomLink']).netloc:
            item['zoomLink'] = ''
        if published:
            # Published rows contain the display label, not the raw recurrence rule.
            label = raw.get('recurrenceLabel')
            if not isinstance(label, str) or not label.strip():
                raise ValueError('Invalid published recurrence label')
            if any(raw.get(key) != item[key] for key in ('mid', 'modeType', 'room', 'zoomRoom', *PUBLIC_DETAILS)):
                raise ValueError('Invalid published meeting fields or joining link')
            item['recurrenceLabel'] = label
        else:
            item['recurrenceLabel'] = recurrence_label(raw)
        item['startDateTime'], item['endDateTime'] = start.isoformat(), end.isoformat()
        unique[(item['mid'] or item['title'], item['startDateTime'], item['endDateTime'])] = item
    return sorted(unique.values(), key=lambda m: (instant(m['startDateTime']), m['title']))

def for_day(meetings, day, category):
    start = datetime.combine(day, datetime.min.time(), ZONE)
    end = datetime.combine(day + timedelta(days=1), datetime.min.time(), ZONE)
    return [m for m in meetings if instant(m['startDateTime']) < end and instant(m['endDateTime']) > start
            and (TYPES[category] is None or TYPES[category] in m['calType'])]

def calendar_weeks(settings):
    weeks = int(settings.get('CALENDAR_WEEKS', 5))
    if not 1 <= weeks <= 12:
        raise ValueError('CALENDAR_WEEKS must be between 1 and 12')
    return weeks


def build_snapshot(settings, now=None, fetcher=fetch_week, detail_fetcher=fetch_detail):
    now = now or datetime.now(timezone.utc)
    today = now.astimezone(ZONE).date()
    current_week = today - timedelta(days=(today.weekday() + 1) % 7)
    month_start = today.replace(day=1)
    start = month_start - timedelta(days=(month_start.weekday() + 1) % 7)
    weeks = calendar_weeks(settings)
    horizon = current_week + timedelta(weeks=weeks, days=-1)
    month_end = horizon.replace(day=monthrange(horizon.year, horizon.month)[1])
    end = month_end + timedelta(days=(5 - month_end.weekday()) % 7)
    records = []
    week_start = start
    while week_start <= end:
        records.extend(fetcher(settings['CALENDAR_FEED_URL'], week_start, settings.get('CALENDAR_TIMEOUT', 20)))
        week_start += timedelta(weeks=1)
    if settings.get('CALENDAR_FETCH_DETAILS', False):
        mids = sorted({m['mid'] for m in records if isinstance(m, dict) and isinstance(m.get('mid'), str) and m['mid']})
        def fetch(mid):
            return mid, detail_fetcher(settings['CALENDAR_FEED_URL'], mid, settings.get('CALENDAR_TIMEOUT', 20))
        with ThreadPoolExecutor(max_workers=4) as executor:
            details = dict(executor.map(fetch, mids))
        # Enrich public display fields only; never replace occurrence times,
        # room/mode, or categories with a recurring series' base instance.
        records = [{**record, **{key: details.get(record.get('mid'), {}).get(key, record.get(key, ''))
                    for key in PUBLIC_DETAILS}} for record in records]
    meetings = normalize(records)
    meetings = [m for m in meetings if instant(m['startDateTime']).astimezone(ZONE).date() <= end
                and instant(m['endDateTime']).astimezone(ZONE).date() >= start]
    return {'schemaVersion': 1, 'updatedAt': now.astimezone(timezone.utc).isoformat(),
            'startDate': start.isoformat(), 'endDate': end.isoformat(), 'today': today.isoformat(),
            'meetings': meetings}

def published_snapshot(settings, now=None):
    request = Request(settings['CALENDAR_SNAPSHOT_URL'], headers={
        'Accept': 'application/json', 'Cache-Control': 'no-cache',
        'User-Agent': 'ICR-Website-Build/1.0 (+https://ithacacommunityrecovery.org/)',
    })
    data = fetch_json(request, settings.get('CALENDAR_TIMEOUT', 20))
    if (not isinstance(data, dict) or type(data.get('schemaVersion')) is not int
            or data['schemaVersion'] != 1 or not isinstance(data.get('meetings'), list)):
        raise ValueError('Invalid published calendar schema')

    now = now or datetime.now(timezone.utc)
    updated = instant(data.get('updatedAt'))
    age = now.astimezone(timezone.utc) - updated
    if not timedelta(0) <= age <= timedelta(hours=settings['CALENDAR_SNAPSHOT_MAX_AGE_HOURS']):
        raise ValueError('Published calendar is expired or dated in the future')

    today = now.astimezone(ZONE).date()
    start = date.fromisoformat(data['startDate'])
    end = date.fromisoformat(data['endDate'])
    if start > today or end < today + timedelta(days=6):
        raise ValueError('Published calendar does not cover the seven-day signage window')

    meetings = normalize(data['meetings'], published=True)
    for meeting in meetings:
        if (instant(meeting['startDateTime']).astimezone(ZONE).date() > end
                or instant(meeting['endDateTime']).astimezone(ZONE).date() < start):
            raise ValueError('Published meeting is outside the snapshot date range')
    # Rebuild the embedded day without advancing the original freshness clock.
    return {'schemaVersion': 1, 'updatedAt': data['updatedAt'], 'today': today.isoformat(),
            'startDate': start.isoformat(), 'endDate': end.isoformat(), 'meetings': meetings}


def prepare(pelican):
    settings = pelican.settings
    settings.pop('_CALENDAR_SNAPSHOT', None)
    # A configuration mistake must not be hidden by a successful fallback.
    calendar_weeks(settings)
    if not settings.get('CALENDAR_FEED_URL'):
        raise ValueError('CALENDAR_FEED_URL is required')
    try:
        snapshot = build_snapshot(settings)
    except Exception as error:
        if not settings.get('CALENDAR_SNAPSHOT_URL'):
            raise RuntimeError('Calendar refresh failed and no published URL is configured.') from error
        logger = logging.getLogger(__name__)
        logger.warning('Live calendar refresh failed (%s). Checking published schedule.',
                       type(error).__name__)
        try:
            snapshot = published_snapshot(settings)
        except Exception as failure:
            raise RuntimeError('No usable published calendar. Stop publication and retain the last deployment.') from failure
        logger.warning('Calendar fallback: using published schedule retrieved %s, covering %s through %s.',
                       snapshot['updatedAt'], snapshot['startDate'], snapshot['endDate'])
    settings['_CALENDAR_SNAPSHOT'] = snapshot


def signage_recurrence(label):
    """Shorten the calendar's public recurrence label for television."""
    rule = label.split(';')[0]
    frequency, _, days = rule.partition(' on ')
    if frequency != 'Repeats every week' or not days:
        return {'One-time meeting': 'One-time event', 'Recurring meeting': 'Recurring',
                'Repeats every day': 'Daily', 'Repeats every week': 'Weekly',
                'Repeats every month': 'Monthly', 'Repeats every year': 'Yearly'
                }.get(frequency, frequency.removeprefix('Repeats ').capitalize())

    order = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    selected = {day.strip().title() for day in days.split(',')}
    if not selected.issubset(order):
        return 'Weekly'
    indices = [i for i, day in enumerate(order) if day in selected]
    if len(indices) == 7:
        return 'Daily'
    if indices == list(range(5)):
        return 'Weekdays'
    if len(indices) == 1:
        return order[indices[0]] + 's'
    if len(indices) >= 3 and indices[-1] - indices[0] == len(indices) - 1:
        return order[indices[0]][:3] + '–' + order[indices[-1]][:3]
    return ', '.join(order[i][:3] for i in indices)


def signage_days(snapshot):
    """Only put public display fields on the TV. Each start belongs to one slide."""
    days = {}
    for meeting in snapshot['meetings']:
        start, end = [instant(meeting[key + 'DateTime']).astimezone(ZONE)
                      for key in ('start', 'end')]
        if meeting['modeType'] == 'Remote':
            continue
        row = {key: meeting[key] for key in ('title', 'calType', 'room', 'modeType')}
        row['recurrence'] = signage_recurrence(meeting.get('recurrenceLabel', ''))
        for key, value in [('start', start), ('end', end)]:
            row[key] = value.strftime('%I:%M %p').lstrip('0')
            row[key + 'Ms'] = int(value.timestamp() * 1000)
        days.setdefault(start.date().isoformat(), []).append(row)
    return days


def add_context(generator):
    snapshot = generator.settings['_CALENDAR_SNAPSHOT']
    today = date.fromisoformat(snapshot['today'])
    groups = {}
    for category in TYPES:
        groups[category] = []
        for meeting in for_day(snapshot['meetings'], today, category):
            item = dict(meeting)
            for key in ('start', 'end'):
                time = instant(item[key + 'DateTime']).astimezone(ZONE)
                item[key + 'Label'] = time.strftime('%I:%M %p').lstrip('0')
            groups[category].append(item)
    generator.context['signage_days'] = signage_days
    # Only embed fields used for the homepage's first paint.
    hero_fields = ('title', 'calType', 'modeType', 'startDateTime', 'endDateTime', 'zoomLink')
    generator.context['home_meetings'] = [
        {key: m[key] for key in hero_fields} for m in snapshot['meetings']
        if m['modeType'] in ('Remote', 'Hybrid') and instant(m['endDateTime']).astimezone(ZONE).date() >= today
    ]
    generator.context['calendar_snapshot'] = snapshot
    generator.context['calendar_today'] = groups
    generator.context['calendar_updated_label'] = instant(snapshot['updatedAt']).astimezone(ZONE).strftime('%B %d, %Y at %I:%M %p %Z')

def write_snapshot(pelican):
    output = Path(pelican.settings['OUTPUT_PATH']) / 'calendar'
    output.mkdir(parents=True, exist_ok=True)
    (output / 'meetings.json').write_text(json.dumps(pelican.settings['_CALENDAR_SNAPSHOT'], ensure_ascii=False), encoding='utf-8')

def register():
    signals.initialized.connect(prepare)
    signals.generator_init.connect(add_context)
    signals.finalized.connect(write_snapshot)
