(() => {
  'use strict';
  const schedule = JSON.parse(document.querySelector('#schedule').textContent);
  const board = document.querySelector('main');
  const zone = 'America/New_York';
  const weekly = board.dataset.period === 'weekly';
  const {localDate, addDays} = ICRCalendar;
  const weekLabel = new Intl.DateTimeFormat('en-US', {timeZone: zone, month:'short', day:'numeric'});
  const weekday = new Intl.DateTimeFormat('en-US', {timeZone: zone, weekday:'short'});
  const dateLabel = new Intl.DateTimeFormat('en-US', {
    timeZone: zone, weekday: 'long', month: 'long', day: 'numeric'
  });
  const floors = new Map([
    ['Unity Room', 'Basement'], ['Serenity Room', 'First floor'],
    ['Seeds of Hope Room', 'Second floor'], ['Room for Improvement', 'Second floor']
  ]);
  const attendance = new Map([
    ['Hybrid', 'Also online'], ['Remote', 'Online only'], ['In Person', 'In person only']
  ]);
  // The scheduler groups several fellowships under Other.
  const groups = new Map([
    ['Warrior Women Wednesday SLAA', 'SLAA'],
    ['Gamblers Anonymous', 'GA'], ['Marijuana Anonymous', 'MA'],
    ['Food Addicts Anonymous', 'FAA']
  ]);

  function element(tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  }

  function cell(primary, secondary) {
    const node = document.createElement('div');
    node.append(element('strong', primary));
    if (secondary) node.append(element('span', secondary));
    return node;
  }

  const progress = document.querySelector('#progress');
  const counter = document.querySelector('.date strong');
  const duration = 12000;
  const countdown = document.querySelector('#countdown');
  let deadline;
  function updateCountdown() {
    const seconds = Math.max(1, Math.ceil((deadline - performance.now()) / 1000));
    countdown.textContent = 'Next page in ' + seconds + 's';
  }
  let page = 0, pageCount = 1;
  let currentDay;
  let timer;

  function paginate(items) {
    const pages = [];
    let start = 0;
    while (items.length - start > 5) {
      const remaining = items.length - start;
      const count = Math.ceil(remaining / 5);
      const ideal = Math.ceil(remaining / count);
      // Prefer a nearby break between groups without adding extra slides.
      const options = [ideal, ideal - 1, ideal + 1];
      const size = options.find(n => n <= 5 && remaining - n <= (count - 1) * 5 &&
        items[start + n - 1].startMs !== items[start + n].startMs);
      const end = start + (size || ideal);
      pages.push(items.slice(start, end));
      start = end;
    }
    pages.push(items.slice(start));
    return pages;
  }

  function weeklyRows(rows, now) {
    const groups = new Map();
    for (const m of rows) {
      if (m.modeType === 'Remote') continue;
      const key = JSON.stringify([m.title, m.calType, m.room, m.modeType, m.start, m.end, m.recurrence === 'One-time event']);
      if (!groups.has(key)) groups.set(key, {...m, days: [], active: false});
      const item = groups.get(key);
      item.days.push(weekday.format(m.startMs));
      item.active ||= now >= m.startMs && now < m.endMs;
    }
    for (const m of groups.values()) {
      // A rolling week can start on any weekday. Keep recurring labels consistent.
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
        .filter(day => m.days.includes(day)).join(', ');
      m.oneTime = m.recurrence === 'One-time event';
      m.recurrence = days === 'Mon, Tue, Wed, Thu, Fri, Sat, Sun' ? 'Daily' :
        days === 'Mon, Tue, Wed, Thu, Fri, Sat' ? 'Mon–Sat' :
        days === 'Mon, Tue, Wed, Thu, Fri' ? 'Weekdays' : days;
    }
    const minutes = ms => {
      const t = new Date(ms);
      return Number(t.toLocaleTimeString('en-GB', {timeZone: zone, hour:'2-digit', minute:'2-digit'}).replace(':', ''));
    };
    return Array.from(groups.values()).sort((a,b) => minutes(a.startMs) - minutes(b.startMs) ||
      a.title.localeCompare(b.title));
  }

  let liveDay, liveRows, failedDay;
  const check = globalThis.ICRSignageLive?.create({
    api: board.dataset.api,
    period: board.dataset.period,
    update(day, rows, saved) {
      liveDay = day;
      liveRows = rows;
      failedDay = saved ? day : undefined;
      render(new Date());
    }
  });

  function render(now) {
    const day = localDate(now);
    const end = weekly ? addDays(day, 6) : day;
    document.querySelector('time').textContent = weekly
      ? weekLabel.format(new Date(day + 'T12:00Z')) + ' – ' + weekLabel.format(new Date(end + 'T12:00Z'))
      : dateLabel.format(now);
    const live = day === liveDay && liveRows !== undefined;
    const covered = live || (day >= board.dataset.start && end <= board.dataset.end);
    document.querySelector('#saved').hidden = !covered || failedDay !== day;
    let meetings = live ? liveRows : schedule[day] || [];
    if (weekly && covered) {
      if (!live) meetings = Array.from({length: 7}, (_, i) => schedule[addDays(day, i)] || []).flat();
      meetings = weeklyRows(meetings, now);
    } else if (!covered) meetings = [];
    if (progress) {
      const pages = paginate(meetings);
      if (day !== currentDay || page >= pages.length || progress.hidden !== (pages.length === 1)) {
        clearTimeout(timer);
        timer = null;
        progress.firstElementChild.getAnimations?.().forEach(animation => animation.cancel());
        page = 0;
        if (weekly && currentDay !== day) {
          try {
            const saved = JSON.parse(localStorage.getItem('icr:weekly:next'));
            if (saved?.day === day && Number.isInteger(saved.page) && saved.page >= 0)
              page = saved.page % pages.length;
          } catch { /* Storage may be disabled on the player. */ }
        }
        currentDay = day;
      }
      meetings = pages[page];
      counter.hidden = countdown.hidden = progress.hidden = pages.length === 1;
      counter.textContent = (page + 1) + ' of ' + pages.length;
      pageCount = pages.length;
      if (weekly && meetings.length) {
        // A short playlist slot may reload the URL before a rotation finishes.
        try {
          localStorage.setItem('icr:weekly:next', JSON.stringify({day, page: (page + 1) % pageCount}));
        } catch { /* Continuous rotation still works without storage. */ }
      }
      if (!timer) {
        if (!progress.hidden) {
          deadline = performance.now() + duration;
          updateCountdown();
          progress.firstElementChild.animate?.([{transform: 'scaleX(0)'}, {transform: 'scaleX(1)'}], duration);
        }
        timer = setTimeout(() => {
          timer = null;
          page = (page + 1) % pageCount;
          refresh();
        }, duration);
      }
    }
    board.replaceChildren();
    if (!meetings.length) {
      board.style.removeProperty('--rows');
      board.append(element('p', covered ? (weekly ? 'No meetings at 518 in the next seven days.' : progress ? 'No meetings scheduled today.' : 'No meetings scheduled for this part of the day.')
        : 'Schedule unavailable. Please check the website.'));
      return;
    }

    board.style.setProperty('--rows', meetings.length);
    for (const m of meetings) {
      const row = document.createElement('section');
      row.className = 'columns meeting';
      const active = weekly ? m.active : now >= m.startMs && now < m.endMs;
      const remote = m.modeType === 'Remote';
      const type = m.calType.map(t => t === 'Other' ? groups.get(m.title) || t : t);
      const mode = element('b', attendance.get(m.modeType) || 'Check website');
      mode.className = remote ? 'online' : m.modeType === 'Hybrid' ? 'hybrid' : 'local';
      const location = remote ? mode : cell(m.room || 'Room not listed', floors.get(m.room));
      if (!remote) {
        const details = location.querySelector('span') || location.appendChild(element('span', ''));
        if (details.textContent) details.append(' · ');
        details.append(mode);
      }
      const meeting = cell(m.title, type.join(' / ') || 'Other');
      const group = meeting.lastElementChild;
      if (m.recurrence === 'One-time event') {
        group.append(element('b', m.recurrence));
      } else if (m.recurrence) {
        group.append(element('small', ' · ' + m.recurrence));
      }
      if (m.oneTime) group.append(element('b', 'One-time event'));
      row.append(cell(m.start, 'to ' + m.end), meeting, location);
      if (active) {
        row.classList.add('active');
        group.append(element('em', 'In progress'));
      }
      board.append(row);
    }

    // Keep every row on the slide, including unusually long titles and busy days.
    for (let size = 4; size >= 1; size -= 0.125) {
      board.style.fontSize = size + 'vh';
      if (Array.from(board.children).every(row =>
        row.scrollWidth <= row.clientWidth + 1 &&
        Array.from(row.children).every(child => child.offsetHeight <= row.clientHeight - 4))) break;
    }
  }

  function refresh() {
    render(new Date());
    check?.();
  }
  refresh();
  window.addEventListener('resize', refresh);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  if (progress) setInterval(() => { if (!countdown.hidden) updateCountdown(); }, 250);
  else setInterval(refresh, 30000);
})();
