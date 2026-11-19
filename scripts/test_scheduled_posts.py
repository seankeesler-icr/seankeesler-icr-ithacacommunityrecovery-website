"""Publishing windows are inclusive at the start and exclusive at hide-on."""
from datetime import date
from pathlib import Path
from types import SimpleNamespace
from unittest import TestCase
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'plugins'))
from scheduled_posts import window

class ScheduledPostsTests(TestCase):
    def test_window_boundaries(self):
        post=SimpleNamespace(publish_on='2026-11-18',hide_on='2026-12-01')
        for today,expected in [('2026-11-17','upcoming'),('2026-11-18','active'),('2026-11-30','active'),('2026-12-01','expired')]:
            self.assertEqual(window(post,date.fromisoformat(today))[1],expected)
    def test_invalid_windows_fail_build(self):
        for start,end in [('2026-11-18','2026-11-18'),('2026-12-01','2026-11-18'),('bad','2026-12-01')]:
            with self.assertRaises(ValueError):window(SimpleNamespace(publish_on=start,hide_on=end),date(2026,11,18))
    def test_missing_window_fails_build(self):
        with self.assertRaises(ValueError):window(SimpleNamespace(),date(2026,11,18))
    def test_only_active_posts_enter_listing_context(self):
        from unittest.mock import patch
        from datetime import datetime
        import scheduled_posts
        active=SimpleNamespace(post='true',publish_on='2026-11-18',hide_on='2026-12-01')
        future=SimpleNamespace(post='true',publish_on='2026-12-01',hide_on='2026-12-02')
        expired=SimpleNamespace(post='true',publish_on='2026-11-01',hide_on='2026-11-18')
        generator=SimpleNamespace(pages=[active,future,expired],context={})
        with patch.object(scheduled_posts,'datetime') as clock:
            clock.now.return_value=datetime(2026,11,18,12)
            scheduled_posts.prepare([generator])
        self.assertEqual(generator.context['active_posts'],[active])
        self.assertFalse(future.post_visible)
        self.assertFalse(expired.post_visible)
