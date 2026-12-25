"""Show announcement pages in listings only inside their publishing window."""
from datetime import date, datetime
from zoneinfo import ZoneInfo
from pelican import signals


def window(post, today):
    try:
        start = date.fromisoformat(post.publish_on)
        end = date.fromisoformat(post.hide_on)
    except (AttributeError, TypeError, ValueError) as error:
        raise ValueError('Posts require Publish_on and Hide_on in YYYY-MM-DD format') from error
    if end <= start:
        raise ValueError('Hide_on must be later than Publish_on')
    return start, 'upcoming' if today < start else 'expired' if today >= end else 'active'


def prepare(generators):
    today = datetime.now(ZoneInfo('America/New_York')).date()
    posts = []
    for generator in generators:
        for page in getattr(generator, 'pages', []):
            if str(getattr(page, 'post', '')).lower() != 'true':
                continue
            start, state = window(page, today)
            page.post_visible = state == 'active'
            page.post_window_state = state
            page.post_published = start
            if hasattr(page, 'event_date'):
                try:
                    page.post_event_date = date.fromisoformat(page.event_date)
                except (ValueError, TypeError) as error:
                    raise ValueError(f'{page.slug}: Event_date must be YYYY-MM-DD') from error
            posts.append(page)
    active = sorted((p for p in posts if p.post_visible), key=lambda p: p.post_published, reverse=True)
    featured = [p for p in active if str(getattr(p, 'featured', '')).lower() == 'true']
    regular = [p for p in active if p not in featured]
    for generator in generators:
        generator.context['featured_posts'] = featured
        generator.context['active_posts'] = active
        generator.context['latest_posts'] = regular[:3]


def register():
    signals.all_generators_finalized.connect(prepare)
