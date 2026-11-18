/* Live calendar with the last successful Pelican build as a fallback. */
(() => {
  'use strict';
  const zone = 'America/New_York';
  const categoryTypes = {all: null, aa: 'AA', 'al-anon': 'Al-Anon', other: 'Other'};
  const dateParts = new Intl.DateTimeFormat('en-US', {timeZone: zone, year:'numeric', month:'2-digit', day:'2-digit'});
  const timeFormat = new Intl.DateTimeFormat('en-US', {timeZone: zone, hour:'numeric', minute:'2-digit'});
  function localDate(value = new Date()) {
    const parts = Object.fromEntries(dateParts.formatToParts(new Date(value)).map(p => [p.type, p.value]));
    return `${parts.year}-${parts.month}-${parts.day}`;
  }
  function validDate(value) {
    return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value + 'T12:00:00Z')) && new Date(value + 'T12:00:00Z').toISOString().slice(0,10) === value;
  }
  function addDays(value, count) {
    const d = new Date(value + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() + count);
    return d.toISOString().slice(0,10);
  }
  function weekStart(value) { return addDays(value, -new Date(value + 'T12:00:00Z').getUTCDay()); }
  function viewDates(value, view) {
    const start = view === 'month' ? value.slice(0,7)+'-01' : view === 'week' ? weekStart(value) : value;
    const count = view === 'month' ? new Date(Date.UTC(Number(value.slice(0,4)), Number(value.slice(5,7)), 0)).getUTCDate() : view === 'week' ? 7 : 1;
    return Array.from({length:count}, (_,i)=>addDays(start,i));
  }
  function navigate(value, view, direction) {
    if(view !== 'month') return addDays(value,direction*(view === 'week' ? 7 : 1));
    const date = new Date(value.slice(0,7)+'-01T12:00:00Z');
    date.setUTCMonth(date.getUTCMonth()+direction);
    return date.toISOString().slice(0,10);
  }
  function label(value, short = false) {
    return new Intl.DateTimeFormat('en-US', {timeZone:'UTC', weekday:short?'short':'long', month:short?'short':'long', day:'numeric', year:short?undefined:'numeric'}).format(new Date(value + 'T12:00:00Z'));
  }
  function normalize(data) {
    if (!Array.isArray(data)) throw Error('Invalid meeting feed');
    const unique = new Map();
    for (const m of data) {
      if (!m || typeof m.title !== 'string' || !Array.isArray(m.calType) || !m.calType.every(t=>typeof t==='string') || !Number.isFinite(Date.parse(m.startDateTime)) || !Number.isFinite(Date.parse(m.endDateTime)) || Date.parse(m.endDateTime) <= Date.parse(m.startDateTime)) throw Error('Invalid meeting record');
      const item={title:m.title,calType:m.calType,startDateTime:m.startDateTime,endDateTime:m.endDateTime};
      for(const key of ['mid','room','zoomRoom','modeType','description','zoomLink','zid','zoomPasscode','zoomInvitation','recurrenceLabel']){
        if(m[key]!=null && typeof m[key]!=='string')throw Error('Invalid meeting field');
        item[key]=m[key] || '';
      }
      if(!item.recurrenceLabel && typeof m.isRecurring==='boolean')item.recurrenceLabel=m.isRecurring?'Recurring meeting':'One-time meeting';
      unique.set(`${item.mid || item.title}|${item.startDateTime}|${item.endDateTime}`, item);
    }
    return [...unique.values()].sort((a,b)=>Date.parse(a.startDateTime)-Date.parse(b.startDateTime) || a.title.localeCompare(b.title));
  }
  function forDay(data, date, category) {
    return data.filter(m => {
      const start = localDate(m.startDateTime), end = localDate(m.endDateTime);
      // A meeting ending exactly at midnight does not belong to the next day.
      const last = localDate(Date.parse(m.endDateTime) - 1);
      return start <= date && last >= date && (!categoryTypes[category] || m.calType.includes(categoryTypes[category]));
    });
  }
  function safeLink(value) {
    try { const u = new URL(value); return u.protocol === 'https:' ? u.href : null; } catch { return null; }
  }
  function matchesFilters(m, mode = '', room = '', query = '') {
    return (!mode || m.modeType === mode) && (!room || m.room === room || m.zoomRoom === room) &&
      (!query.trim() || [m.title, m.description, m.room, m.zoomRoom, ...(m.calType || [])].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  }
  function validateSnapshot(snapshot) {
    if (!snapshot || snapshot.schemaVersion !== 1 || !validDate(snapshot.startDate) || !validDate(snapshot.endDate) || snapshot.endDate < snapshot.startDate || !Number.isFinite(Date.parse(snapshot.updatedAt))) throw Error('Invalid snapshot');
    return {...snapshot,meetings:normalize(snapshot.meetings),source:'saved'};
  }
  function createScheduleLoader({api, snapshotURL, fetcher=fetch, now=()=>Date.now(), timeout=12000}) {
    const cache=new Map(), pending=new Map();
    let saved;
    async function read(url){
      const controller=new AbortController();
      const timer=setTimeout(()=>controller.abort(),timeout);
      try{
        const response=await fetcher(url,{credentials:'omit',cache:'no-store',signal:controller.signal});
        if(!response.ok)throw Error('Schedule unavailable');
        return await response.json();
      }finally{clearTimeout(timer);}
    }
    function snapshot(){
      saved ||= read(snapshotURL).then(validateSnapshot).catch(error=>{saved=undefined;throw error;});
      return saved;
    }
    async function live(start,end,force=false){
      const key=start+'|'+end;
      if(!force && cache.has(key) && now()-cache.get(key).fetchedAt<60000)return cache.get(key);
      if(pending.has(key))return pending.get(key);
      const request=(async()=>{
        // Include the preceding day so overnight meetings can continue into
        // the first visible day. Split months at the API's 31-day limit.
        const requests=[];
        for(let first=addDays(start,-1);first<=end;){
          const last=addDays(first,30)<end?addDays(first,30):end;
          const url=new URL(api.replace(/\/$/,'')+'/range');
          url.searchParams.set('startDate',first);url.searchParams.set('endDate',last);
          requests.push(read(url.href).then(normalize));
          first=addDays(last,1);
        }
        const meetings=normalize((await Promise.all(requests)).flat());
        const fetchedAt=now();
        const result={meetings,startDate:start,endDate:end,updatedAt:new Date(fetchedAt).toISOString(),fetchedAt,source:'live'};
        // Keep only a small, recent cache; never present cached data as a fresh check.
        for(const [key,value] of cache)if(fetchedAt-value.fetchedAt>=60000)cache.delete(key);
        if(cache.size>=12)cache.delete(cache.keys().next().value);
        cache.set(key,result);
        return result;
      })();
      pending.set(key,request);
      try{return await request;}finally{pending.delete(key);}
    }
    return async function(start,end,{force=false}={}){
      try{return await live(start,end,force);}
      catch(error){
        console.warn('Live calendar request failed; loading the saved schedule.',error);
        return await snapshot();
      }
    };
  }
  // Pure helpers also support deterministic timezone/category tests.
  globalThis.ICRCalendar = {localDate, validDate, addDays, weekStart, viewDates, navigate, normalize, forDay, safeLink, matchesFilters, validateSnapshot, createScheduleLoader};
  if (typeof document === 'undefined') return;
  const root = document.querySelector('[data-calendar]');
  if (!root) return;
  const $ = selector => root.querySelector(selector);
  const initialParams = new URL(location.href).searchParams;
  let selected = validDate(initialParams.get('date') || '') ? initialParams.get('date') : localDate();
  let view = ['day','week','month'].includes(initialParams.get('view')) ? initialParams.get('view') : 'day';
  let sequence = 0;
  const dayStates = new Map();
  const getSchedule=createScheduleLoader({api:root.dataset.api,snapshotURL:root.dataset.snapshot});
  const category = root.dataset.category;
  $('[data-date]').value = selected;
  $('.calendar-toolbar').hidden = false;
  $('[data-filters]').hidden = false;

  function element(tag, text, cls) {
    const e = document.createElement(tag);
    if (text !== undefined) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  }
  function card(m, date) {
    const item = element('li', undefined, 'meeting-card');
    const clock = element('div', undefined, 'meeting-time');
    const start = element('time', timeFormat.format(new Date(m.startDateTime)));
    start.dateTime = m.startDateTime;
    const end = element('time', timeFormat.format(new Date(m.endDateTime)));
    end.dateTime = m.endDateTime;
    clock.append(start, element('span','–'), end);
    if (localDate(m.startDateTime) < date) clock.append(element('small','Continues from previous day'));
    if (localDate(m.endDateTime) > date) clock.append(element('small','Ends ' + label(localDate(m.endDateTime), true)));
    const body = element('div', undefined, 'meeting-body');
    body.append(element('h4', m.title));
    const rooms = [m.room, m.zoomRoom && 'Zoom: '+m.zoomRoom].filter(Boolean);
    if (rooms.length) body.append(element('p', rooms.join(' · '),'meeting-location'));
    const tags = element('div', undefined, 'meeting-tags');
    for (const type of m.calType) {
      const badge=element('span',type);badge.dataset.type=type;tags.append(badge);
    }
    if(m.modeType){
      const badge=element('span',m.modeType==='Remote'?'Zoom':m.modeType==='Hybrid'?'Hybrid · In person + Zoom':m.modeType);
      badge.dataset.mode=m.modeType;tags.append(badge);
    }
    body.append(tags);
    const more = element('details',undefined,'meeting-details');
    const summary = element('summary','Meeting details');
    summary.append(element('span',' for '+m.title,'sr-only'));
    more.append(summary);
    if (m.recurrenceLabel) more.append(element('p',m.recurrenceLabel));
    if (m.description) more.append(element('p',m.description,'meeting-description'));
    const online = safeLink(m.zoomLink);
    if (online) { const a=element('a','Join Zoom Meeting ↗','meeting-join');a.href=online;a.target='_blank';a.rel='noopener noreferrer';more.append(a); }
    if (m.zid) more.append(element('p','Meeting ID: '+m.zid));
    if (m.zoomPasscode) more.append(element('p','Passcode: '+m.zoomPasscode));
    if (m.zoomInvitation) { const invitation=element('details');invitation.append(element('summary','Zoom invitation'),element('pre',m.zoomInvitation));more.append(invitation); }
    if (['Hybrid','Remote'].includes(m.modeType) && !online) more.append(element('p','Online joining details are not supplied in the public calendar data.'));
    if (m.mid) { const a=element('a','View this meeting in the recovery calendar ↗');a.href='https://ithaca-recovery.vercel.app/?mid='+encodeURIComponent(m.mid);more.append(a); }
    body.append(more);
    item.append(clock, body);
    return item;
  }
  async function load({force=false}={}) {
    if (!validDate(selected)) return;
    const mine = ++sequence;
    // Carry the same date and view through ordinary category links, including
    // opening a category in a new tab. URLs also preserve state on reload.
    const currentURL = new URL(location.href);
    currentURL.searchParams.set('view',view);
    currentURL.searchParams.set('date',selected);
    history.replaceState(null,'',currentURL);
    for(const link of root.querySelectorAll('.meeting-tabs a')){
      const url=new URL(link.href);
      url.searchParams.set('view',view);
      url.searchParams.set('date',selected);
      link.href=url.href;
    }
    const dates = viewDates(selected,view);
    const start = dates[0];
    $('[data-heading]').textContent = view==='month' ? new Intl.DateTimeFormat('en-US',{timeZone:'UTC',month:'long',year:'numeric'}).format(new Date(start+'T12:00:00Z')) : view==='week' ? `${label(start,true)} – ${label(dates[6],true)}` : label(selected);
    for (const b of root.querySelectorAll('[data-view]')) b.setAttribute('aria-pressed',String(b.dataset.view===view));
    $('[data-previous]').setAttribute('aria-label',`Previous ${view}`);
    $('[data-next]').setAttribute('aria-label',`Next ${view}`);
    const external = new URL('https://ithaca-recovery.vercel.app/signage');
    external.searchParams.set('view',view==='month'?'week':view);
    if (categoryTypes[category]) external.searchParams.set('types',categoryTypes[category]);
    $('[data-external]').href=external.href;
    $('[data-status]').textContent='Checking current meetings…';
    $('[data-retry]').hidden=true;
    root.setAttribute('aria-busy','true');
    $('[data-refresh]').disabled=true;
    try {
      const snapshot=await getSchedule(start,dates.at(-1),{force});
      if(mine!==sequence)return;
      const data=snapshot.meetings;
      const roomSelect=$('[data-room]'), previousRoom=roomSelect.value;
      const rooms=[...new Set(data.filter(m=>!categoryTypes[category]||m.calType.includes(categoryTypes[category])).flatMap(m=>[m.room,m.zoomRoom]).filter(Boolean))].sort();
      if(previousRoom && !rooms.includes(previousRoom))rooms.push(previousRoom);
      roomSelect.replaceChildren(element('option','All rooms'));
      roomSelect.firstChild.value='';
      for(const room of rooms){const option=element('option',room);option.value=room;roomSelect.append(option);}
      roomSelect.value=previousRoom;
      // Navigation remains available outside the saved range: the live API
      // may cover dates that were not present when the site was built.
      $('[data-date]').removeAttribute('min');$('[data-date]').removeAttribute('max');
      $('[data-previous]').disabled=false;$('[data-next]').disabled=false;
      const updated = new Intl.DateTimeFormat('en-US',{timeZone:zone,dateStyle:'medium',timeStyle:'short'}).format(new Date(snapshot.updatedAt));
      $('[data-updated]').textContent=snapshot.source==='live'?'Live schedule checked '+updated+' (Ithaca time).':'Live calendar unavailable. Showing the saved schedule from '+updated+' (Ithaca time).';
      $('[data-retry]').hidden=snapshot.source==='live';
      if(dates.every(date=>date<snapshot.startDate || date>snapshot.endDate)) {
        $('[data-meetings]').replaceChildren();
        $('[data-status]').textContent='This date is outside the saved schedule ('+label(snapshot.startDate,true)+' – '+label(snapshot.endDate,true)+'). Open the full schedule for current meetings.';
        return;
      }
      let total=0;
      const fragment=document.createDocumentFragment();
      let monthGrid;
      if(view==='month'){
        const scroll=element('div',undefined,'calendar-month-scroll');
        scroll.tabIndex=0;
        scroll.setAttribute('role','region');
        scroll.setAttribute('aria-label','Monthly meeting calendar. Scroll horizontally on small screens.');
        monthGrid=element('div',undefined,'calendar-month-grid');
        for(const day of ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']){
          monthGrid.append(element('div',day,'calendar-weekday'));
        }
        const offset=new Date(start+'T12:00:00Z').getUTCDay();
        for(let i=0;i<offset;i++){
          const blank=element('div',undefined,'calendar-month-blank');
          blank.setAttribute('aria-hidden','true');
          monthGrid.append(blank);
        }
        scroll.append(monthGrid);
        fragment.append(scroll);
      }
      for(const date of dates){
        const meetings=forDay(data,date,category).filter(m=>matchesFilters(m,$('[data-mode]').value,$('[data-room]').value,$('[data-search]').value));total+=meetings.length;
        const available=date>=snapshot.startDate && date<=snapshot.endDate;
        if(view==='month'){
          const cell=element('section',undefined,'calendar-month-day');
          cell.setAttribute('aria-label',label(date));
          if(date===localDate())cell.classList.add('is-today');
          if(!available)cell.classList.add('is-unavailable');
          const heading=element('h3');
          const dayButton=element('button',String(Number(date.slice(-2))),'calendar-month-date');
          dayButton.type='button';
          dayButton.setAttribute('aria-label','View meetings for '+label(date));
          if(date===localDate())dayButton.setAttribute('aria-current','date');
          dayButton.disabled=!available;
          const openDay=()=>{selected=date;view='day';$('[data-date]').value=date;load();};
          dayButton.addEventListener('click',openDay);
          heading.append(dayButton);
          cell.append(heading);
          if(!available)cell.append(element('p','Schedule unavailable','calendar-month-note'));
          else if(!meetings.length)cell.append(element('p','No meetings','calendar-month-note'));
          else{
            const list=element('ul',undefined,'calendar-month-events');
            for(const meeting of meetings){
              const item=element('li');
              const event=element('button',undefined,'calendar-month-event');
              event.type='button';
              event.dataset.type=meeting.calType[0] || 'Other';
              const time=element('time',timeFormat.format(new Date(meeting.startDateTime)));
              time.dateTime=meeting.startDateTime;
              event.append(time,element('span',meeting.title));
              const badges=element('span',undefined,'meeting-tags');
              for(const type of meeting.calType){const badge=element('span',type);badge.dataset.type=type;badges.append(badge);}
              if(meeting.modeType){const badge=element('span',meeting.modeType==='Remote'?'Zoom':meeting.modeType);badge.dataset.mode=meeting.modeType;badges.append(badge);}
              event.append(badges);
              event.setAttribute('aria-label',meeting.title+', '+time.textContent+', '+label(date)+'. View day and meeting details.');
              event.addEventListener('click',openDay);
              item.append(event);list.append(item);
            }
            cell.append(list);
          }
          monthGrid.append(cell);
          continue;
        }
        const section=element(view!=='day'?'details':'section',undefined,'meeting-day');
        const heading=element('h3',date===localDate()?'Today · '+label(date,true):label(date,true));
        if(view!=='day'){
          section.classList.add('meeting-day-collapsible');
          section.open=dayStates.get(date) ?? (view==='week' || date===localDate());
          const summary=element('summary');
          summary.append(heading,element('span',available?`${meetings.length} meeting${meetings.length===1?'':'s'}`:'Schedule unavailable','meeting-day-count'));
          section.append(summary);
          section.addEventListener('toggle',()=>{
            if(section.isConnected)dayStates.set(date,section.open);
          });
        }else section.append(heading);
        if(!available)section.append(element('p','This day is outside the saved schedule. Open the full schedule for current meetings.','calendar-empty'));
        else if(meetings.length){const list=element('ul',undefined,'meeting-list');for(const m of meetings)list.append(card(m,date));section.append(list);}
        else section.append(element('p','No meetings match this date and the selected filters.','calendar-empty'));
        fragment.append(section);
      }
      if(monthGrid){
        const trailing=(7-dates.length%7-new Date(start+'T12:00:00Z').getUTCDay()+7)%7;
        for(let i=0;i<trailing;i++){
          const blank=element('div',undefined,'calendar-month-blank');
          blank.setAttribute('aria-hidden','true');monthGrid.append(blank);
        }
      }
      $('[data-meetings]').replaceChildren(fragment);
      $('[data-status]').textContent=`${total} meeting${total===1?'':'s'} listed${categoryTypes[category]?' for '+categoryTypes[category]:''}.` + (dates.some(date=>date<snapshot.startDate || date>snapshot.endDate)?' Some days are outside the saved schedule and are marked unavailable.':'');
    } catch(error) {
      if(mine!==sequence)return;
      $('[data-meetings]').replaceChildren();
      $('[data-updated]').textContent='The live calendar and saved schedule could not be loaded.';
      $('[data-status]').textContent='Meetings are unavailable right now. Try again or open the full schedule below.';
      $('[data-retry]').hidden=false;
    } finally {
      if(mine===sequence){root.removeAttribute('aria-busy');$('[data-refresh]').disabled=false;}
    }
  }
  for(const b of root.querySelectorAll('[data-view]'))b.addEventListener('click',()=>{view=b.dataset.view;load();});
  $('[data-previous]').addEventListener('click',()=>{selected=navigate(selected,view,-1);$('[data-date]').value=selected;load();});
  $('[data-next]').addEventListener('click',()=>{selected=navigate(selected,view,1);$('[data-date]').value=selected;load();});
  $('[data-today]').addEventListener('click',()=>{selected=localDate();$('[data-date]').value=selected;load();});
  $('[data-date]').addEventListener('change',e=>{if(validDate(e.target.value)){selected=e.target.value;load();}});
  $('[data-retry]').addEventListener('click',()=>load({force:true}));
  $('[data-refresh]').addEventListener('click',()=>load({force:true}));
  $('[data-mode]').addEventListener('change',load);
  $('[data-room]').addEventListener('change',load);
  $('[data-search]').addEventListener('input',load);
  $('[data-clear]').addEventListener('click',()=>{$('[data-mode]').value='';$('[data-room]').value='';$('[data-search]').value='';load();});
  // Refresh visible calendars every minute and when returning to the tab.
  // Avoid disrupting an expanded meeting's details while someone reads them.
  function refresh(){
    if(!document.hidden && !root.hasAttribute('aria-busy') && !root.querySelector('.meeting-details[open]'))load();
  }
  setInterval(refresh,60000);
  document.addEventListener('visibilitychange',refresh);
  load();
})();
