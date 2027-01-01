(() => {
  'use strict';
  const hero = document.querySelector('.hero-photo');
  if (!hero) return;

  const welcome = hero.querySelector('.hero-copy');
  const panel = hero.querySelector('.hero-meetings');
  const list = panel.querySelector('[data-list]');
  const banner = document.querySelector('.featured-post');
  const originalPosition = hero.nextSibling;
  const time = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit'
  });
  let meetings = JSON.parse(document.getElementById('home-schedule').textContent);
  let previous = null;
  let timer;

  const mobile = window.matchMedia('(max-width: 800px)');
  const photoTemplate = hero.querySelector('#hero-picture');
  let picture;

  function syncPhoto() {
    if (welcome.hidden && mobile.matches) {
      picture?.remove();
      picture = null;
      return;
    }
    if (!picture) {
      picture = photoTemplate.content.querySelector('picture').cloneNode(true);
      hero.prepend(picture);
    }
    // Prevent a desktop meeting from fetching the mobile source on rotation.
    const source = picture.querySelector('source');
    source.media = welcome.hidden ? 'not all' : mobile.media;
  }
  mobile.addEventListener('change', syncPhoto);

  function element(tag, text, className) {
    const node = document.createElement(tag);
    node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function render() {
    clearTimeout(timer);
    const now = Date.now();
    let next = now + 60000;
    const visible = [];
    for (const meeting of meetings) {
      if (!['Remote', 'Hybrid'].includes(meeting.modeType)) continue;
      const start = Date.parse(meeting.startDateTime);
      const end = Date.parse(meeting.endDateTime);
      if (now >= end) continue;
      if (start - now > 600000) {
        next = Math.min(next, start - 600000);
        continue;
      }
      const upcoming = now < start;
      const boundary = upcoming ? start : end;
      const minutes = Math.ceil((boundary - now) / 60000);
      next = Math.min(next, boundary - (minutes - 1) * 60000);
      const status = upcoming
        ? `Starts in ${minutes} minute${minutes === 1 ? '' : 's'}`
        : `In progress · ${minutes} min left`;
      visible.push({meeting, start, end, upcoming, status});
    }
    timer = setTimeout(render, next - now);
    // Ignore differences in non-displayed fields and timestamp formats.
    const key = JSON.stringify(visible.map(({meeting: m, start, end}) =>
      [m.title, m.calType, m.modeType, start, end, m.zoomLink]));
    function updateStatus(node, item) {
      node.className = item.upcoming ? 'meeting-status upcoming' : 'meeting-status';
      node.textContent = item.status;
    }
    // Keep keyboard focus on the join link during countdown updates.
    if (previous === key) {
      visible.forEach((item, index) => {
        updateStatus(list.children[index].firstChild, item);
      });
      return;
    }
    previous = key;

    const cards = visible.map((item, index) => {
      const {meeting, start, end} = item;
      const card = document.createElement('article');
      const format = meeting.modeType === 'Remote' ? 'Online' : 'Hybrid';
      const status = document.createElement('p');
      updateStatus(status, item);
      const badges = element('div', '', 'hero-badges');
      for (const label of [...meeting.calType, format]) badges.append(element('span', label));
      card.append(status, element(index ? 'h2' : 'h1', meeting.title), badges,
        element('p', `${time.format(start)} – ${time.format(end)} ET`));
      const link = meeting.zoomLink;
      if (link) {
        const join = element('a', 'Join via Zoom ↗', 'button');
        join.href = link;
        join.target = '_blank';
        join.rel = 'noopener noreferrer';
        join.setAttribute('aria-label', 'Join via Zoom — ' + meeting.title);
        card.append(join);
      }
      return card;
    });
    list.replaceChildren(...cards);
    welcome.hidden = cards.length > 0;
    panel.hidden = !welcome.hidden;
    hero.classList.toggle('has-meetings', welcome.hidden);
    syncPhoto();
    if (banner && hero.nextSibling !== (welcome.hidden ? banner : originalPosition)) {
      hero.parentNode.insertBefore(hero, welcome.hidden ? banner : originalPosition);
    }
  }

  // Render before the deferred calendar bundle or network response is needed.
  render();
  document.addEventListener('DOMContentLoaded', () => {
    const calendar = window.ICRCalendar;
    if (!calendar) return;
    const load = calendar.createScheduleLoader({
      api: hero.dataset.api, snapshotURL: hero.dataset.snapshot
    });

    async function refresh() {
      const today = calendar.localDate();
      try {
        const result = await load(today, calendar.addDays(today, 1), {force: true});
        meetings = result.meetings.map(m => ({...m, zoomLink: calendar.safeLink(m.zoomLink) || ''}));
      } catch {
        // Keep the last usable schedule. The clock still removes ended meetings.
      }
      render();
    }

    refresh();
    setInterval(() => { if (!document.hidden) refresh(); }, 300000);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) { render(); refresh(); }
    });
  });
})();
