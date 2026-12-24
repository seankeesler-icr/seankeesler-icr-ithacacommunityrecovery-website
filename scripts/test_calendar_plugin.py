"""Offline tests for the build-time plugin: python -m unittest discover -s scripts."""
from datetime import datetime, date, timezone
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace
from unittest import TestCase
from unittest.mock import patch
import sys, json
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'plugins'))
import recovery_calendar as calendar

class CalendarPluginTests(TestCase):
    def setUp(self):
        self.meeting = {'mid':'one', 'title':'Shared AA / Al-Anon', 'startDateTime':'2026-11-12T17:00:00Z', 'endDateTime':'2026-11-12T18:00:00Z', 'calType':['AA','Al-Anon'], 'room':'Unity Room', 'modeType':'In Person', 'zoomRoom':''}
        self.settings = {'CALENDAR_FEED_URL':'https://example.org/api', 'CALENDAR_WEEKS':5}
        self.now = datetime(2026,11,12,16,tzinfo=timezone.utc)
    def test_signage_recurrence(self):
        weekly = 'Repeats every week on '
        for label, expected in [
            (weekly + 'Wednesday, Monday, Tuesday, Thursday, Friday', 'Weekdays'),
            (weekly + 'Monday, Tuesday, Wednesday, Thursday, Friday, Saturday', 'Mon–Sat'),
            (weekly + 'Wednesday, Sunday, Monday, Tuesday, Thursday, Friday, Saturday', 'Daily'),
            (weekly + 'Wednesday', 'Wednesdays'),
            (weekly + 'Wednesday, Monday, Tuesday, Friday', 'Mon, Tue, Wed, Fri'),
            ('Repeats every month; ends 2027-01-01', 'Monthly'),
            ('Repeats every 2 weeks on Wednesday', 'Every 2 weeks'),
            ('One-time meeting', 'One-time event'),
            ('', ''),
        ]:
            self.assertEqual(calendar.signage_recurrence(label), expected)

    def test_signage_split_uses_local_start_and_omits_credentials(self):
        noon = dict(self.meeting, zoomPasscode='private', zoomLink='https://example.org')
        afternoon = dict(noon, startDateTime='2026-11-12T18:00:00Z',
                         endDateTime='2026-11-12T19:00:00Z')
        late = dict(noon, startDateTime='2026-11-13T01:00:00Z',
                    endDateTime='2026-11-13T02:00:00Z')
        snapshot = {'meetings': [noon, afternoon, late]}
        for period, starts in [('morning', ['12:00 PM']), ('evening', ['1:00 PM', '8:00 PM']),
                               ('daily', ['12:00 PM', '1:00 PM', '8:00 PM'])]:
            days = calendar.signage_days(snapshot, period)
            self.assertEqual(list(days), ['2026-11-12'])
            self.assertEqual([row['start'] for row in days['2026-11-12']], starts)
            self.assertNotIn('zoom', json.dumps(days).lower())

    def test_rolling_weeks_and_deduplication(self):
        calls=[]
        def fetch(base,start,timeout):
            calls.append(start)
            return [self.meeting]
        snapshot=calendar.build_snapshot(self.settings,self.now,fetch)
        self.assertEqual(calls,[date(2026,11,1),date(2026,11,8),date(2026,11,15),date(2026,11,22),date(2026,11,29),date(2026,12,6),date(2026,12,13),date(2026,12,20),date(2026,12,27)])
        self.assertEqual(snapshot['startDate'],'2026-11-01')
        self.assertEqual(snapshot['endDate'],'2027-01-02')
        self.assertEqual(len(snapshot['meetings']),1)
        self.assertEqual(snapshot['updatedAt'],'2026-11-12T16:00:00+00:00')
    def test_shared_categories_and_exclusive_midnight(self):
        data=calendar.normalize([self.meeting])
        for category in ('all','aa','al-anon'):
            self.assertEqual(len(calendar.for_day(data,date(2026,11,12),category)),1)
        self.assertEqual(calendar.for_day(data,date(2026,11,12),'other'),[])
        overnight=calendar.normalize([{**self.meeting,'startDateTime':'2026-11-13T04:00:00Z','endDateTime':'2026-11-13T05:00:00Z'}])
        self.assertEqual(len(calendar.for_day(overnight,date(2026,11,12),'all')),1)
        self.assertEqual(calendar.for_day(overnight,date(2026,11,13),'all'),[])
    def test_dst_and_ithaca_day(self):
        snapshot=calendar.build_snapshot(self.settings,datetime(2026,11,13,2,tzinfo=timezone.utc),lambda *args:[])
        self.assertEqual(snapshot['today'],'2026-11-12')
        dst=calendar.normalize([{**self.meeting,'startDateTime':'2026-11-01T05:30:00Z','endDateTime':'2026-11-01T06:30:00Z'}])
        self.assertEqual(len(calendar.for_day(dst,date(2026,11,1),'all')),1)
    def test_validation_and_safe_public_fields(self):
        for invalid in ({**self.meeting,'startDateTime':'invalid'}, {**self.meeting,'calType':'AA'}, {**self.meeting,'endDateTime':'2026-11-12T16:00:00Z'}):
            with self.assertRaises(ValueError):calendar.normalize([invalid])
        cleaned=calendar.normalize([{**self.meeting,'private':'do not publish','zoomRoom':'Serenity Room - Zoom','zoomLink':'javascript:alert(1)'}])[0]
        self.assertNotIn('private',cleaned)
        self.assertEqual(cleaned['zoomRoom'],'Serenity Room - Zoom')
        self.assertEqual(cleaned['zoomLink'],'')
    def test_empty_feed_is_valid_but_network_failure_aborts(self):
        self.assertEqual(calendar.build_snapshot(self.settings,self.now,lambda *args:[])['meetings'],[])
        with patch.object(calendar,'build_snapshot',side_effect=OSError('offline')):
            with self.assertRaises(RuntimeError):calendar.prepare(SimpleNamespace(settings=self.settings))
        self.assertNotIn('_CALENDAR_SNAPSHOT',self.settings)
    def test_static_output_and_nojavascript_context(self):
        snapshot=calendar.build_snapshot(self.settings,self.now,lambda *args:[self.meeting])
        with TemporaryDirectory() as directory:
            settings={**self.settings,'_CALENDAR_SNAPSHOT':snapshot,'OUTPUT_PATH':directory}
            generator=SimpleNamespace(settings=settings,context={})
            calendar.add_context(generator)
            self.assertEqual(generator.context['calendar_today']['aa'][0]['startLabel'],'12:00 PM')
            self.assertEqual(generator.context['calendar_today']['other'],[])
            calendar.write_snapshot(SimpleNamespace(settings=settings))
            saved=json.loads((Path(directory)/'calendar/meetings.json').read_text())
            self.assertEqual(saved,snapshot)

    def test_public_details_enriched_once_without_replacing_occurrences(self):
        calls=[]
        def details(base, mid, timeout):
            calls.append(mid)
            return {'mid':mid, 'description':'Open meeting', 'zoomLink':'https://example.org/join', 'zid':'123456789', 'zoomPasscode':'test-code', 'zoomInvitation':'Public invitation', 'email':'internal@example.org', 'creator':'Internal', 'room':'WRONG', 'startDateTime':'2000-01-01T00:00:00Z'}
        snapshot=calendar.build_snapshot({**self.settings,'CALENDAR_FETCH_DETAILS':True},self.now,lambda *args:[{**self.meeting,'zoomRoom':'Serenity Room - Zoom'}],details)
        self.assertEqual(calls,['one'])
        meeting=snapshot['meetings'][0]
        self.assertEqual(meeting['zoomRoom'],'Serenity Room - Zoom')
        self.assertEqual(meeting['zoomLink'],'https://example.org/join')
        self.assertEqual(meeting['description'],'Open meeting')
        self.assertEqual(meeting['room'],'Unity Room')
        self.assertTrue(meeting['startDateTime'].startswith('2026-11-12'))
        self.assertNotIn('email',meeting)
        self.assertNotIn('creator',meeting)
    def test_recurrence_summary(self):
        label=calendar.recurrence_label({'isRecurring':True,'recurrencePattern':{'type':'weekly','interval':2,'daysOfWeek':['Monday','Thursday']}})
        self.assertEqual(label,'Repeats every 2 weeks on Monday, Thursday')

    def test_static_event_template_escapes_public_text(self):
        from jinja2 import Environment, FileSystemLoader
        environment=Environment(loader=FileSystemLoader(str(Path(__file__).resolve().parents[1]/'theme/templates')))
        meeting=calendar.normalize([{**self.meeting,'title':'<script>bad()</script>','description':'<img src=x onerror=bad()>','zoomRoom':'Unity Room - Zoom','zoomLink':'https://example.org/join','zid':'123','zoomPasscode':'code','zoomInvitation':'Public invitation'}])[0]
        meeting.update(startLabel='12:00 PM',endLabel='1:00 PM')
        output=environment.get_template('meeting-card.html').render(meeting=meeting)
        self.assertNotIn('<script>',output)
        self.assertNotIn('<img src=x',output)
        self.assertIn('&lt;script&gt;',output)
        self.assertNotIn('Unity Room - Zoom',output)
        self.assertIn('Attend online',output)
        self.assertNotIn('Meeting details',output)
        self.assertNotIn('Recovery calendar',output)
        self.assertIn('class="meeting-header"',output)
        self.assertNotIn(meeting['recurrenceLabel'],output)
        self.assertNotIn('<details',output)
        self.assertIn('Unity Room · Basement',output)
        self.assertNotIn('Full joining instructions',output)
        self.assertIn('https://example.org/join',output)
        self.assertNotIn('Passcode:',output)
        self.assertNotIn('Meeting ID:',output)
        self.assertNotIn('Public invitation',output)

    def test_week_request_uses_documented_start_date_only(self):
        from io import BytesIO
        with patch.object(calendar, 'urlopen', return_value=BytesIO(b'[]')) as request:
            self.assertEqual(calendar.fetch_week('https://example.org/api/', date(2026,11,15), 20), [])
        self.assertEqual(request.call_args.args[0].full_url, 'https://example.org/api/week?startDate=2026-11-15')

    def test_schedule_attendee_fields_and_nullable_details(self):
        record={**self.meeting, 'zoomLink':'https://example.org/join', 'zid':'123',
                'zoomPasscode':'code', 'zoomInvitation':None, 'description':''}
        snapshot=calendar.build_snapshot(self.settings,self.now,lambda *args:[record])
        meeting=snapshot['meetings'][0]
        self.assertEqual(meeting['zoomLink'],'https://example.org/join')
        self.assertEqual(meeting['zid'],'123')
        self.assertEqual(meeting['zoomPasscode'],'code')
        self.assertEqual(meeting['zoomInvitation'],'')

    def test_full_month_includes_past_meetings_and_year_boundary(self):
        past={**self.meeting,'startDateTime':'2026-11-02T17:00:00Z','endDateTime':'2026-11-02T18:00:00Z'}
        snapshot=calendar.build_snapshot(self.settings,self.now,lambda *args:[past])
        self.assertEqual(len(calendar.for_day(snapshot['meetings'],date(2026,11,2),'all')),1)
        calls=[]
        def fetch(base,start,timeout):
            calls.append(start)
            return []
        snapshot=calendar.build_snapshot(self.settings,datetime(2026,12,31,16,tzinfo=timezone.utc),fetch)
        self.assertLessEqual(snapshot['startDate'],'2026-12-01')
        self.assertGreaterEqual(snapshot['endDate'],'2027-01-31')
        self.assertEqual((calls[-1]-calls[0]).days,7*(len(calls)-1))

    def test_timeout_during_body_read_retries_whole_request(self):
        from io import BytesIO
        broken=BytesIO(b'')
        with patch.object(calendar, 'urlopen', side_effect=[broken,BytesIO(b'[]')]) as request, patch.object(calendar,'sleep') as pause:
            with patch.object(calendar.json,'load',side_effect=[TimeoutError('read timed out'),[]]):
                self.assertEqual(calendar.fetch_week('https://example.org/api',date(2026,11,1),20),[])
        self.assertTrue(broken.closed)
        self.assertEqual(request.call_count,2)
        pause.assert_called_once_with(1)

    def test_transient_failure_retries_are_bounded(self):
        with patch.object(calendar,'urlopen',side_effect=TimeoutError('read timed out')) as request, patch.object(calendar,'sleep') as pause:
            with self.assertRaisesRegex(RuntimeError,'after 3 attempts'):
                calendar.fetch_detail('https://example.org/api','one',20)
        self.assertEqual(request.call_count,3)
        self.assertEqual([c.args[0] for c in pause.call_args_list],[1,2])

    def test_only_transient_http_errors_are_retried(self):
        from io import BytesIO
        from urllib.error import HTTPError
        for status, retries in [(503,True),(404,False)]:
            error=HTTPError('https://example.org/api',status,'error',{},None)
            with patch.object(calendar,'urlopen',side_effect=[error,BytesIO(b'[]')]) as request, patch.object(calendar,'sleep'):
                if retries:
                    self.assertEqual(calendar.fetch_week('https://example.org/api',date(2026,11,1),20),[])
                    self.assertEqual(request.call_count,2)
                else:
                    with self.assertRaises(HTTPError):calendar.fetch_week('https://example.org/api',date(2026,11,1),20)
                    self.assertEqual(request.call_count,1)

    def test_invalid_json_does_not_retry(self):
        from io import BytesIO
        with patch.object(calendar,'urlopen',return_value=BytesIO(b'not json')) as request, patch.object(calendar,'sleep') as pause:
            with self.assertRaises(json.JSONDecodeError):calendar.fetch_week('https://example.org/api',date(2026,11,1),20)
        self.assertEqual(request.call_count,1)
        pause.assert_not_called()

    def test_fallback_url_stays_on_preview_or_deployed_origin(self):
        from urllib.parse import urljoin
        from jinja2 import Environment, FileSystemLoader
        environment=Environment(loader=FileSystemLoader(str(Path(__file__).resolve().parents[1]/'theme/templates')))
        snapshot=calendar.build_snapshot(self.settings,self.now,lambda *args:[])
        html=environment.get_template('calendar.html').render(
            SITEURL='https://example.org/subdirectory',CALENDAR_FEED_URL='https://example.org/api',
            page={'calendar':'all'},
            calendar_snapshot=snapshot,calendar_today={'all':[]})
        self.assertNotIn('data-external',html)
        self.assertNotIn('full schedule',html.lower())
        self.assertIn('data-snapshot="../calendar/meetings.json"',html)
        self.assertIn('src="../theme/calendar.js?v=20261223-meeting-pages"',html)
        self.assertIn(f'data-built-day="{snapshot["today"]}"',html)
        for page_url,expected in [
            ('http://localhost:8000/icr-new-meetings-page/','http://localhost:8000/calendar/meetings.json'),
            ('https://example.org/subdirectory/icr-new-meetings-page/','https://example.org/subdirectory/calendar/meetings.json')]:
            self.assertEqual(urljoin(page_url,'../calendar/meetings.json'),expected)

    def test_api_demo_embeds_no_meetings_or_snapshot_reference(self):
        from jinja2 import Environment, FileSystemLoader, StrictUndefined
        environment=Environment(loader=FileSystemLoader(str(Path(__file__).resolve().parents[1]/'theme/templates')),undefined=StrictUndefined)
        html=environment.get_template('calendar.html').render(
            SITEURL='',CALENDAR_FEED_URL='https://example.org/api',
            page={'calendar':'all','calendar_api_only':'true'})
        self.assertIn('data-api-only="true"',html)
        self.assertIn('<div data-meetings></div>',html)
        self.assertNotIn('meetings.json',html)
        self.assertNotIn('meeting-card',html)
