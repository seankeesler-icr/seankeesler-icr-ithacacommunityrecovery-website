/* Cache only display fields, separately for daily and weekly schedules. */
(() => {
  'use strict';
  const {localDate, addDays, createScheduleLoader} = ICRCalendar;
  const ttl = 15 * 60 * 1000;
  const zone = 'America/New_York';
  const time = new Intl.DateTimeFormat('en-US', {timeZone: zone, hour: 'numeric', minute: '2-digit'});
  const hour = new Intl.DateTimeFormat('en-US', {timeZone: zone, hour: '2-digit', hourCycle: 'h23'});
  const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  function recurrence(m) {
    if (m.isRecurring === false) return 'One-time event';
    const pattern = m.recurrencePattern;
    if (!pattern) return m.isRecurring ? 'Recurring' : '';
    const {type, interval, daysOfWeek} = pattern;
    const unit = {daily:'day', weekly:'week', monthly:'month', yearly:'year'}[type];
    if (!unit) return 'Recurring';
    if (interval > 1) return 'Every ' + interval + ' ' + unit + 's';
    if (type !== 'weekly' || !Array.isArray(daysOfWeek)) return type[0].toUpperCase() + type.slice(1);
    const days = weekdays.filter(day => daysOfWeek.includes(day));
    if (!days.length) return 'Weekly';
    if (days.length === 7) return 'Daily';
    if (days.length === 5 && days[4] === 'Friday') return 'Weekdays';
    if (days.length === 1) return days[0] + 's';
    const short = days.map(day => day.slice(0, 3));
    if (days.length >= 3 && weekdays.indexOf(days.at(-1)) - weekdays.indexOf(days[0]) === days.length - 1)
      return short[0] + '–' + short.at(-1);
    return short.join(', ');
  }

  function prepareRecord(m) {
    const {mid, title, calType, modeType, room, startDateTime, endDateTime} = m;
    return {mid, title, calType, modeType, room, startDateTime, endDateTime, recurrenceLabel: recurrence(m)};
  }

  function displayRow(m) {
    const startMs = Date.parse(m.startDateTime), endMs = Date.parse(m.endDateTime);
    return {
      title: m.title, calType: m.calType, modeType: m.modeType, room: m.room,
      startMs, endMs, start: time.format(startMs), end: time.format(endMs),
      recurrence: m.recurrenceLabel
    };
  }

  function create({api, period, update, now = Date.now, fetcher = fetch}) {
    const load = createScheduleLoader({api, fetcher, now, allowFallback: false, prepareRecord});
    const weekly = period === 'weekly';
    const key = (weekly ? 'icr:signage:rolling:v1:' : 'icr:signage:v1:') + api;
    let day, pending, nextCheck = 0, latest;
    function show(rows, saved) {
      if (weekly) return update(day, rows?.filter(row => row.modeType !== 'Remote'), saved);
      update(day, rows?.filter(row => period === 'daily' ||
        (Number(hour.format(row.startMs)) < 13) === (period === 'morning')), saved);
    }

    async function check() {
      const stamp = now();
      const today = localDate(stamp);
      const end = weekly ? addDays(today, 6) : today;
      function inRange(value) {
        const date = localDate(value);
        return date >= today && date <= end;
      }
      if (day !== today) {
        day = today;
        latest = undefined;
        nextCheck = 0;
      }
      if (pending === today || stamp < nextCheck) return;
      try {
        const cached = JSON.parse(localStorage.getItem(key));
        if (cached?.day === today && Number.isFinite(cached.at) && cached.at <= stamp &&
            stamp - cached.at < ttl && Array.isArray(cached.rows) &&
            cached.rows.every(r => r && inRange(r.startMs) && Array.isArray(r.calType) &&
              typeof r.title === 'string' && r.endMs > r.startMs)) {
          latest = cached.rows;
          nextCheck = cached.at + ttl;
          show(latest, false);
          return;
        }
      } catch { /* Private or restricted signage browsers may disable storage. */ }
      pending = today;
      try {
        const result = await load(today, end, {force: true});
        if (localDate(now()) !== today || day !== today) return;
        // The shared loader also requests the preceding day for overnight meetings.
        latest = result.meetings.filter(m => inRange(m.startDateTime)).map(displayRow);
        nextCheck = result.fetchedAt + ttl;
        try {
          localStorage.setItem(key, JSON.stringify({day, at: result.fetchedAt, rows: latest}));
        } catch { /* Continue with the in-memory copy. */ }
        show(latest, false);
      } catch {
        if (localDate(now()) !== today || day !== today) return;
        nextCheck = now() + 60000;
        show(latest, true);
      } finally {
        if (pending === today) pending = undefined;
      }
    }
    return check;
  }
  globalThis.ICRSignageLive = {create};
})();
