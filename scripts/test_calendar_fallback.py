"""Offline CAL-FR-06/07/08/11 checks for the Pelican build."""
import json
import logging
from datetime import datetime, timedelta, timezone
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
from types import SimpleNamespace
from unittest import TestCase
from unittest.mock import patch

from pelican import Pelican
from pelican.settings import read_settings

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'plugins'))
import recovery_calendar as calendar


class BuildFallbackTests(TestCase):
    def setUp(self):
        self.now = datetime(2027, 1, 2, 2, tzinfo=timezone.utc)  # Jan 1 in Ithaca
        self.settings = {
            'CALENDAR_FEED_URL': 'https://example.org/api',
            'CALENDAR_SNAPSHOT_URL': 'https://example.org/calendar/meetings.json',
            'CALENDAR_SNAPSHOT_MAX_AGE_HOURS': 48,
        }
        meeting = dict(title='Published group', mid='test', calType=['AA'], modeType='Hybrid',
                       startDateTime='2027-01-02T01:45:00Z', endDateTime='2027-01-02T02:45:00Z',
                       isRecurring=True, recurrencePattern={'type': 'daily'},
                       zoomLink='https://example.org/join')
        self.saved = calendar.build_snapshot(
            self.settings, self.now - timedelta(hours=48), lambda *args: [meeting])
        self.saved['endDate'] = '2027-01-07'

    def test_live_success_never_requests_published_schedule(self):
        def respond(request, timeout):
            self.assertIn('/api/week?', request.full_url)
            return []  # An empty live schedule is valid.
        with patch.object(calendar, 'fetch_json', side_effect=respond) as fetch:
            calendar.prepare(SimpleNamespace(settings=self.settings))
        self.assertTrue(fetch.called)
        self.assertEqual(self.settings['_CALENDAR_SNAPSHOT']['meetings'], [])

    def test_detail_failure_discards_partial_live_data(self):
        calls = []

        def respond(request, timeout):
            calls.append(request.full_url)
            if request.full_url == self.settings['CALENDAR_SNAPSHOT_URL']:
                return self.saved
            if '/week?' in request.full_url:
                return [dict(self.saved['meetings'][0], title='Partial live meeting')]
            raise TimeoutError('details unavailable')

        self.settings['CALENDAR_FETCH_DETAILS'] = True
        with patch.object(calendar, 'fetch_json', side_effect=respond), \
                patch.object(calendar, 'datetime', wraps=datetime) as clock, \
                patch.object(logging.getLogger(calendar.__name__), 'warning'):
            clock.now.return_value = self.now
            calendar.prepare(SimpleNamespace(settings=self.settings))
        self.assertEqual(calls[-2:], ['https://example.org/api/test', self.settings['CALENDAR_SNAPSHOT_URL']])
        self.assertEqual(self.settings['_CALENDAR_SNAPSHOT']['meetings'], self.saved['meetings'])

    def test_both_sources_unreachable(self):
        with patch.object(calendar, 'fetch_json', side_effect=TimeoutError) as fetch, \
                patch.object(logging.getLogger(calendar.__name__), 'warning'), self.assertRaises(RuntimeError):
            calendar.prepare(SimpleNamespace(settings=self.settings))
        self.assertEqual(fetch.call_count, 2)
        self.assertNotIn('_CALENDAR_SNAPSHOT', self.settings)

    def test_validation_boundaries(self):
        with patch.object(calendar, 'fetch_json', return_value=self.saved):
            result = calendar.published_snapshot(self.settings, self.now)
            self.assertEqual(result['today'], '2027-01-01')
            self.assertEqual(result['updatedAt'], self.saved['updatedAt'])
            self.assertEqual(result['meetings'], self.saved['meetings'])
            with self.assertRaisesRegex(ValueError, 'expired'):
                calendar.published_snapshot(self.settings, self.now + timedelta(microseconds=1))

        row = self.saved['meetings'][0]
        for change in [
            {'schemaVersion': 2}, {'meetings': {}}, {'updatedAt': '2027-01-01'},
            {'updatedAt': '2027-01-03T00:00:00Z'}, {'startDate': '2027-01-02'},
            {'endDate': '2027-01-06'}, {'endDate': 'invalid'}, {'meetings': [{}]},
            {'meetings': [dict(row, zoomLink='javascript:void(0)')]},
            {'meetings': [dict(row, endDateTime=row['startDateTime'])]},
            {'meetings': [dict(row, recurrenceLabel=None)]},
        ]:
            with self.subTest(change=change), patch.object(calendar, 'fetch_json', return_value=self.saved | change):
                with self.assertRaises(ValueError):
                    calendar.published_snapshot(self.settings, self.now)

    def test_outage_builds_then_rejection_preserves_output(self):
        # Use the real templates and plugin lifecycle, with no external requests.
        with TemporaryDirectory() as directory:
            out = Path(directory) / 'output'
            url = self.settings['CALENDAR_SNAPSHOT_URL']
            requests = []

            def respond(request, timeout):
                requests.append(request.full_url)
                if request.full_url == url:
                    return self.saved
                raise TimeoutError('offline')

            def build():
                settings = read_settings(str(ROOT / 'publishconf.py'), override={
                    **self.settings, 'OUTPUT_PATH': str(out), 'SITENAME': 'Unrelated site edit',
                })
                Pelican(settings).run()

            original = self.saved['updatedAt']
            with patch.object(calendar, 'fetch_json', side_effect=respond), \
                    patch.object(calendar, 'datetime', wraps=datetime) as clock, \
                    self.assertLogs(calendar.__name__, level='WARNING') as logs:
                clock.now.return_value = self.now
                for _ in range(2):
                    requests.clear()
                    build()
                    self.assertIn('/api/week?', requests[0])
                    self.assertEqual(requests[1:], [url])
                    self.saved = json.loads((out / 'calendar/meetings.json').read_text())
                    self.assertEqual(self.saved['updatedAt'], original)
                    self.assertEqual(self.saved['today'], '2027-01-01')
                    home = (out / 'index.html').read_text()
                    self.assertIn('Unrelated site edit', home)
                    self.assertIn('Published group', home)
                    self.assertIn('Published group', (out / 'icr-new-meetings-page/index.html').read_text())
                    signage = (out / 'signage-weekly/index.html').read_text()
                    self.assertIn('Published group', signage)
                    self.assertIn('Daily', signage)
                    self.assertNotIn('example.org/join', signage)
                self.assertIn('Calendar fallback', '\n'.join(logs.output))
                for invalid in [None, {}, dict(self.saved, endDate='2027-01-06')]:
                    self.saved = invalid
                    with self.assertRaisesRegex(RuntimeError, 'Stop publication'):
                        build()
                    self.assertEqual((out / 'index.html').read_text(), home)
