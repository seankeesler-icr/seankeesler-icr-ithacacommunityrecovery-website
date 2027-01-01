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
  const minuteFormat=new Intl.DateTimeFormat('en-US',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  function daySegment(meeting,date){
    function minutes(value){const p=Object.fromEntries(minuteFormat.formatToParts(new Date(value)).map(p=>[p.type,p.value]));return Number(p.hour)*60+Number(p.minute);}
    const start=localDate(meeting.startDateTime)<date?0:minutes(meeting.startDateTime);
    const end=localDate(meeting.endDateTime)>date?1440:minutes(meeting.endDateTime);
    // A fall-back clock change can repeat an hour. Keep such meetings visible.
    return {meeting,start,end:end>start?end:Math.min(1440,start+Math.max(1,(Date.parse(meeting.endDateTime)-Date.parse(meeting.startDateTime))/60000))};
  }
  function weekLayout(meetings,date){
    const segments=meetings.map(m=>daySegment(m,date)).sort((a,b)=>a.start-b.start || a.end-b.end);
    let group=[],groupEnd=-1;
    function place(){
      const ends=[];
      for(const segment of group){
        let lane=ends.findIndex(end=>end<=segment.start);
        if(lane<0)lane=ends.length;
        ends[lane]=segment.end;segment.lane=lane;
      }
      for(const segment of group)segment.lanes=ends.length;
    }
    for(const segment of segments){
      if(segment.start>=groupEnd){place();group=[];}
      group.push(segment);groupEnd=Math.max(groupEnd,segment.end);
    }
    place();return segments;
  }
  function label(value, short = false) {
    return new Intl.DateTimeFormat('en-US', {timeZone:'UTC', weekday:short?'short':'long', month:short?'short':'long', day:'numeric', year:undefined}).format(new Date(value + 'T12:00:00Z'));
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
  function roomLocation(room){
    if(!room || !room.trim())return '';
    const name=room.trim();
    const floor=name.toLowerCase()==='unity room'?'Basement':name.toLowerCase()==='serenity room'?'First floor':'Second floor';
    return name+' · '+floor;
  }
  function safeLink(value) {
    try { const u = new URL(value); return u.protocol === 'https:' ? u.href : null; } catch { return null; }
  }
  function matchesFilters(m, mode = '', query = '', name = '') {
    return (!name || m.title === name) && (!mode || m.modeType === mode) &&
      (!query.trim() || [m.title, m.description, m.room, m.zoomRoom, ...(m.calType || [])].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  }
  function validateSnapshot(snapshot) {
    if (!snapshot || snapshot.schemaVersion !== 1 || !validDate(snapshot.startDate) || !validDate(snapshot.endDate) || snapshot.endDate < snapshot.startDate || !Number.isFinite(Date.parse(snapshot.updatedAt))) throw Error('Invalid snapshot');
    return {...snapshot,meetings:normalize(snapshot.meetings),source:'saved'};
  }
  function coversRange(snapshot,start,end) {
    return snapshot.startDate<=start && snapshot.endDate>=end;
  }
  function createScheduleLoader({api, snapshotURL, fetcher=fetch, now=()=>Date.now(), timeout=12000, allowFallback=true, prepareRecord=null}) {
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
        const requests=[], requestURLs=[];
        for(let first=addDays(start,-1);first<=end;){
          const last=addDays(first,30)<end?addDays(first,30):end;
          const url=new URL(api.replace(/\/$/,'')+'/range');
          url.searchParams.set('startDate',first);url.searchParams.set('endDate',last);
          requestURLs.push(url.href);
          requests.push(read(url.href).then(data => {
            if (prepareRecord && Array.isArray(data)) data = data.map(prepareRecord);
            return normalize(data);
          }));
          first=addDays(last,1);
        }
        const meetings=normalize((await Promise.all(requests)).flat());
        const fetchedAt=now();
        const result={meetings,startDate:start,endDate:end,updatedAt:new Date(fetchedAt).toISOString(),fetchedAt,source:'live',requestURLs};
        // Keep only a small, recent cache; never present cached data as a fresh check.
        for(const [key,value] of cache)if(fetchedAt-value.fetchedAt>=60000)cache.delete(key);
        if(cache.size>=12)cache.delete(cache.keys().next().value);
        cache.set(key,result);
        return result;
      })();
      pending.set(key,request);
      try{return await request;}finally{pending.delete(key);}
    }
    async function loadRange(start,end,{force=false,onCached,hasEmbedded=false}={}){
      // A snapshot can predate the request and still cover its entire range.
      // A late snapshot must never overwrite a completed live request.
      const recent=allowFallback && cache.get(start+'|'+end);
      let checking=true;
      let preview;
      if(onCached && allowFallback){
        if(recent)onCached(recent);
        else if(!hasEmbedded){
          preview=snapshot().catch(()=>null);
          preview.then(data=>{
            if(checking && data && coversRange(data,start,end))onCached(data);
          }).catch(error=>console.warn('Could not preview the saved schedule.',error));
        }
      }
      try{return await live(start,end,force);}
      catch(error){
        if(!allowFallback)throw error;
        console.warn('Live calendar request failed; loading the saved schedule.',error);
        if(recent && onCached)return {...recent,source:'saved'};
        if(hasEmbedded)throw error;
        const data=await (preview || snapshot().catch(()=>null));
        if(data && coversRange(data,start,end))return data;
        throw error;
      }finally{checking=false;}
    }
    return loadRange;
  }
  // Pure helpers also support deterministic timezone/category tests.
  globalThis.ICRCalendar = {localDate, validDate, addDays, weekStart, viewDates, navigate, daySegment, weekLayout, normalize, forDay, safeLink, roomLocation, matchesFilters, validateSnapshot, createScheduleLoader};
  if (typeof document === 'undefined') return;
  const root = document.querySelector('[data-calendar]');
  if (!root) return;
  const $ = selector => root.querySelector(selector);
  const initialParams = new URL(location.href).searchParams;
  const apiOnly=root.dataset.apiOnly==='true';
  let selected = validDate(initialParams.get('date') || '') ? initialParams.get('date') : localDate();
  let view = ['day','week','month'].includes(initialParams.get('view')) ? initialParams.get('view') : 'day';
  let sequence = 0;
  const getSchedule=createScheduleLoader({api:root.dataset.api,snapshotURL:root.dataset.snapshot,allowFallback:!apiOnly});
  if(apiOnly){
    $('[data-meetings]').replaceChildren();
    $('[data-updated]').textContent='API-only demonstration: waiting for live meetings. Saved fallback disabled.';
    if($('[data-api-proof]'))$('[data-api-proof]').hidden=false;
  }
  const category = root.dataset.category;
  const listContainer=$('[data-meetings]');
  const builtDay=root.dataset.builtDay;
  const builtList=listContainer.firstElementChild;
  const status=$('[data-status]');
  function showCount(total, partial=false) {
    const text=`${total} meeting${total===1?'':'s'}${categoryTypes[category]?' · '+categoryTypes[category]:''} · All times Eastern.` +
      (partial?' Some days are outside the saved schedule and are marked unavailable.':'');
    if(status.textContent!==text)status.textContent=text;
  }
  let displayedRange;
  let displayedKey;
  // Match timestamps even when the API returns UTC instead of an offset.
  for (const clock of root.querySelectorAll('[data-meetings] time[datetime]')) {
    clock.dateTime = new Date(clock.dateTime).toISOString();
  }
  const formatUpdated = new Intl.DateTimeFormat('en-US',{timeZone:zone,dateStyle:'medium',timeStyle:'short'});
  $('[data-date]').value = selected;
  $('.calendar-toolbar').hidden = false;
  $('[data-filters]').hidden = view==='day';

  function element(tag, text, cls) {
    const e = document.createElement(tag);
    if (text !== undefined) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  }
  function emptyDay(date) {
    const group={all:'meetings',aa:'AA meetings','al-anon':'Al-Anon meetings',other:'other recovery meetings'}[category];
    const empty=element('div',undefined,'calendar-empty');
    empty.append(element('p','No '+group+' are listed for '+label(date)+'.'));
    const week=element('button','View this week','calendar-retry');
    week.type='button';
    week.addEventListener('click',()=>{
      view='week';
      load();
      $('[data-view="week"]').focus();
    });
    empty.append(week);
    return empty;
  }
  // The static day can also be empty while waiting for a live response.
  if(builtList && validDate(builtDay) && builtList.querySelector('.calendar-empty')){
    builtList.replaceChildren(emptyDay(builtDay));
  }
  function card(m, date) {
    const item = element('li', undefined, 'meeting-card');
    const clock = element('div', undefined, 'meeting-time');
    const start = element('time', timeFormat.format(new Date(m.startDateTime)));
    start.dateTime = new Date(m.startDateTime).toISOString();
    const end = element('time', timeFormat.format(new Date(m.endDateTime)));
    end.dateTime = new Date(m.endDateTime).toISOString();
    clock.append(start, ' ', element('span','–'), ' ', end);
    if (localDate(m.startDateTime) < date) clock.append(element('small','Continues from previous day'));
    if (localDate(m.endDateTime) > date) clock.append(element('small','Ends ' + label(localDate(m.endDateTime), true)));
    const body = element('div', undefined, 'meeting-body');
    const heading=element('div',undefined,'meeting-header');
    heading.append(element('h4',m.title));
    if(m.room)body.append(element('p',roomLocation(m.room),'meeting-location'));
    const tags = element('div', undefined, 'meeting-tags');
    for (const type of m.calType) {
      const badge=element('span',type);badge.dataset.type=type;tags.append(badge, ' ');
    }
    if(m.modeType){
      const badge=element('span',m.modeType==='Remote'?'Online':m.modeType);
      badge.dataset.mode=m.modeType;tags.append(badge);
    }
    heading.append(tags);
    body.prepend(heading);
    const more = element('div',undefined,'meeting-details');
    if (m.description) body.append(element('p',m.description,'meeting-description'));
    const online = safeLink(m.zoomLink);
    if(online){
      const join=element('section',undefined,'meeting-online');
      join.setAttribute('aria-label','Attend online');
      if(online){const a=element('a','Join via Zoom ↗','meeting-join');a.href=online;a.target='_blank';a.rel='noopener noreferrer';join.append(a);}
      more.append(join);
    }
    item.append(clock,body,more);
    return item;
  }
  function openMeeting(meeting,date){
    const dialog=element('dialog',undefined,'calendar-meeting-dialog');
    dialog.setAttribute('aria-label',meeting.title);
    const close=element('button','Close','calendar-retry');close.type='button';
    close.addEventListener('click',()=>dialog.close());
    const list=element('ul',undefined,'meeting-list');
    list.append(card(meeting,date));dialog.append(close,element('p',label(date)),list);
    document.body.append(dialog);
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});
    dialog.showModal();
  }
  function weekCalendar(dates,days,snapshot){
    const layouts=days.map((meetings,i)=>weekLayout(meetings,dates[i]));
    const segments=layouts.flat();
    // All days share one time axis. A meeting spanning an hour keeps it visible.
    const pixelsPerHour=80, gapHeight=24;
    const hours=new Map(), gaps=[];
    let height=0, previous;
    for(let hour=0;hour<24;hour++){
      if(!segments.some(s=>s.start<(hour+1)*60 && s.end>hour*60))continue;
      if(previous!==undefined && hour>previous+1){
        gaps.push({top:height,count:hour-previous-1});
        height+=gapHeight;
      }
      hours.set(hour,height);
      height+=pixelsPerHour;
      previous=hour;
    }
    if(!height)height=pixelsPerHour; // Leave room for empty-day notes.
    const scroll=element('div',undefined,'calendar-week-scroll');
    scroll.tabIndex=0;scroll.setAttribute('role','region');
    scroll.setAttribute('aria-label','Weekly meeting calendar. Hours in Ithaca time. Scroll to see all days and times.');
    const grid=element('div',undefined,'calendar-week-grid');
    grid.append(element('div','Ithaca time','calendar-week-corner'));
    for(const date of dates){
      const heading=element('h3',(date===localDate()?'Today · ':'')+label(date,true),'calendar-week-heading');
      if(date===localDate())heading.classList.add('is-today');grid.append(heading);
    }
    const axis=element('div',undefined,'calendar-week-axis');axis.style.height=height+'px';
    for(const [hour,top] of hours){
      const tick=element('div',(hour%12||12)+(hour<12?' AM':' PM'),'calendar-week-hour');
      tick.style.top=top+'px';axis.append(tick);
    }
    for(const gap of gaps){
      const note=element('div',gap.count+' hr gap','calendar-week-gap');
      note.style.top=gap.top+'px';
      note.style.height=gapHeight+'px';
      axis.append(note);
    }
    grid.append(axis);
    for(let i=0;i<dates.length;i++){
      const date=dates[i],column=element('section',undefined,'calendar-week-column');
      column.style.height=height+'px';column.setAttribute('aria-label',label(date));
      if(date===localDate())column.classList.add('is-today');
      if(date<snapshot.startDate || date>snapshot.endDate){
        column.append(element('p','Schedule unavailable','calendar-week-note'));column.classList.add('is-unavailable');
      }else if(!layouts[i].length)column.append(element('p','No meetings','calendar-week-note'));
      for(const top of hours.values()){
        const slot=element('div',undefined,'calendar-week-slot');
        slot.style.top=top+'px';
        slot.style.height=pixelsPerHour+'px';
        column.append(slot);
      }
      for(const gap of gaps){
        const band=element('div',undefined,'calendar-week-gap');
        band.style.top=gap.top+'px';
        band.style.height=gapHeight+'px';
        column.append(band);
      }
      for(const segment of layouts[i]){
        const m=segment.meeting,event=element('button',undefined,'calendar-week-event');event.type='button';
        event.dataset.type=m.calType[0] || 'Other';
        const top=hours.get(Math.floor(segment.start/60));
        event.style.top=(top+(segment.start%60)/60*pixelsPerHour)+'px';
        event.style.height=((segment.end-segment.start)/60*pixelsPerHour)+'px';
        event.style.left=(segment.lane/segment.lanes*100)+'%';
        event.style.width=(100/segment.lanes)+'%';
        const time=timeFormat.format(new Date(m.startDateTime))+'–'+timeFormat.format(new Date(m.endDateTime));
        const compactTime=timeFormat.formatRange(new Date(m.startDateTime),new Date(m.endDateTime));
        event.append(element('span',compactTime,'calendar-week-event-time'), ' ', element('strong',m.title));
        const badges=element('span',undefined,'meeting-tags');
        if(m.modeType){const badge=element('span',m.modeType==='Remote'?'Online':m.modeType);badge.dataset.mode=m.modeType;badges.append(badge);}
        event.append(' ', badges);
        if(segment.end-segment.start<45)event.classList.add('is-short');
        event.title=[m.title,time,m.calType.join(', '),m.modeType,roomLocation(m.room)].filter(Boolean).join(' · ');
        event.setAttribute('aria-label',m.title+', '+label(date)+', '+time+'. '+m.calType.join(', ')+'. '+(m.modeType||'')+'. Open meeting details.');
        event.addEventListener('click',()=>openMeeting(m,date));column.append(event);
      }
      grid.append(column);
    }
    scroll.append(grid);return scroll;
  }
  async function load({force=false}={}) {
    if (!validDate(selected)) return;
    const mine = ++sequence;
    // Carry the same date and view through ordinary category links, including
    // opening a category in a new tab. URLs also preserve state on reload.
    const currentURL = new URL(location.href);
    currentURL.searchParams.delete('apiOnly');
    currentURL.searchParams.set('view',view);
    currentURL.searchParams.set('date',selected);
    history.replaceState(null,'',currentURL);
    for(const link of root.querySelectorAll('.meeting-tabs a')){
      const url=new URL(link.href);
      url.searchParams.delete('apiOnly');
      url.searchParams.set('view',view);
      url.searchParams.set('date',selected);
      link.href=url.href;
    }
    $('[data-filters]').hidden=view==='day';
    const dates = viewDates(selected,view);
    const start = dates[0];
    const end = dates.at(-1);
    const embedded = !apiOnly && view==='day' && builtDay===start && !!builtList;
    // Keep the current DOM during refreshes, but never show a different date's list.
    const range = view + '|' + start + '|' + end;
    const sameRange = range === displayedRange;
    if (!sameRange) {
      displayedRange = range;
      displayedKey = undefined;
      if (embedded) {
        if (listContainer.firstElementChild !== builtList) listContainer.replaceChildren(builtList);
      } else listContainer.replaceChildren();
    }
    delete root.dataset.builtDay;
    const notice=$('[data-updated]');
    // Keep background checks silent while a schedule is already visible.
    notice.hidden=!apiOnly;
    notice.textContent='';
    $('[data-heading]').textContent = view==='month' ? new Intl.DateTimeFormat('en-US',{timeZone:'UTC',month:'long',year:'numeric'}).format(new Date(start+'T12:00:00Z')) : view==='week' ? `${label(start,true)} – ${label(dates[6],true)}` : (selected===localDate()?'Today · ':'')+label(selected);
    for (const b of root.querySelectorAll('[data-view]')) b.setAttribute('aria-pressed',String(b.dataset.view===view));
    $('[data-previous]').setAttribute('aria-label',`Previous ${view}`);
    $('[data-next]').setAttribute('aria-label',`Next ${view}`);
    if(embedded && !sameRange)showCount(root.querySelectorAll('[data-meetings] .meeting-card').length);
    else if(!listContainer.firstElementChild)status.textContent='Loading meetings…';
    $('[data-retry]').hidden=true;
    root.setAttribute('aria-busy','true');
    function render(snapshot,checking=false) {
      if(mine!==sequence)return;
      const data=snapshot.meetings;
      const nameSelect=$('[data-name]'),previousName=nameSelect.value;
      const names=[...new Set(data.filter(m=>!categoryTypes[category]||m.calType.includes(categoryTypes[category])).map(m=>m.title))].sort((a,b)=>a.localeCompare(b));
      // Preserve a chosen meeting when browsing dates without its occurrences.
      if(previousName && !names.includes(previousName))names.push(previousName);
      nameSelect.replaceChildren(element('option','All meeting names'));
      nameSelect.firstChild.value='';
      for(const name of names){const option=element('option',name);option.value=name;nameSelect.append(option);}
      nameSelect.value=previousName;
      // Navigation remains available outside the saved range: the live API
      // may cover dates that were not present when the site was built.
      $('[data-date]').removeAttribute('min');$('[data-date]').removeAttribute('max');
      $('[data-previous]').disabled=false;$('[data-next]').disabled=false;
      const updated = formatUpdated.format(new Date(snapshot.updatedAt));
      notice.hidden=!apiOnly && (checking || snapshot.source==='live');
      notice.textContent=notice.hidden ? '' : 'Live calendar unavailable. The saved schedule from '+updated+' (Ithaca time) may be outdated.';
      $('[data-retry]').hidden=checking || snapshot.source==='live';
      if(apiOnly){
        $('[data-updated]').textContent='API-only: '+data.length+' occurrences received directly from the Calendar API. Checked '+updated+' (Ithaca time). No saved data used.';
        if($('[data-api-requests]')){
          $('[data-api-requests]').replaceChildren();
          for(const url of snapshot.requestURLs){
            const item=element('li'),link=element('a',url);
            link.href=url;link.target='_blank';link.rel='noopener noreferrer';item.append(link);$('[data-api-requests]').append(item);
          }
        }
      }
      const days=dates.map(date=>forDay(data,date,category).filter(m=>view==='day' || matchesFilters(m,$('[data-mode]').value,$('[data-search]').value,$('[data-name]').value)));
      const total=days.reduce((count, meetings)=>count+meetings.length, 0);
      const unavailable=dates.map(date=>date<snapshot.startDate || date>snapshot.endDate);
      showCount(total, unavailable.includes(true));
      // Preserve keyboard focus and horizontal scroll across equivalent responses.
      const key=JSON.stringify([localDate(), unavailable, days.map(day=>day.map(m=>[
        m.title, Date.parse(m.startDateTime), Date.parse(m.endDateTime), m.calType,
        m.modeType, m.room, m.description, safeLink(m.zoomLink)
      ]))]);
      if(key===displayedKey)return;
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
      if(view==='week')fragment.append(weekCalendar(dates,days,snapshot));
      for(let dayIndex=0;dayIndex<dates.length;dayIndex++){
        const date=dates[dayIndex],meetings=days[dayIndex];
        if(view==='week')continue;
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
              event.append(time, ' ', element('span',meeting.title));
              const badges=element('span',undefined,'meeting-tags');
              for(const type of meeting.calType){const badge=element('span',type);badge.dataset.type=type;badges.append(badge, ' ');}
              if(meeting.modeType){const badge=element('span',meeting.modeType==='Remote'?'Online':meeting.modeType);badge.dataset.mode=meeting.modeType;badges.append(badge);}
              event.append(' ', badges);
              event.setAttribute('aria-label',meeting.title+', '+time.textContent+', '+label(date)+'. Open meeting details.');
              event.addEventListener('click',()=>openMeeting(meeting,date));
              item.append(event);list.append(item);
            }
            cell.append(list);
          }
          monthGrid.append(cell);
          continue;
        }
        const section=element('section',undefined,'meeting-day');
        section.setAttribute('aria-label',label(date));
        if(!available)section.append(element('p','This day is outside the saved schedule.','calendar-empty'));
        else if(meetings.length){const list=element('ul',undefined,'meeting-list');for(const m of meetings)list.append(card(m,date));section.append(list);}
        else section.append(emptyDay(date));
        fragment.append(section);
      }
      if(monthGrid){
        const trailing=(7-dates.length%7-new Date(start+'T12:00:00Z').getUTCDay()+7)%7;
        for(let i=0;i<trailing;i++){
          const blank=element('div',undefined,'calendar-month-blank');
          blank.setAttribute('aria-hidden','true');monthGrid.append(blank);
        }
      }
      // On first load the build already rendered today's cards. Compare the
      // list itself because the two section wrappers have different aria labels.
      const initial=embedded && listContainer.firstElementChild===builtList;
      if(!initial || !builtList.firstElementChild?.isEqualNode(fragment.firstElementChild.firstElementChild)){
        listContainer.replaceChildren(fragment);
      }
      displayedKey=key;
    }
    try {
      const snapshot=await getSchedule(start,end,{force,hasEmbedded:embedded,onCached:data=>render(data,true)});
      render(snapshot);
    } catch(error) {
      if(mine!==sequence)return;
      if(embedded){
        notice.hidden=false;
        notice.textContent='Live calendar unavailable. The saved schedule from '+formatUpdated.format(new Date(root.dataset.updated))+' (Ithaca time) may be outdated.';
        $('[data-status]').textContent='Showing saved meetings for '+label(start)+'. All times Eastern.';
        $('[data-retry]').hidden=false;
        return;
      }
      displayedKey=undefined;
      listContainer.replaceChildren();
      $('[data-updated]').hidden=false;
      $('[data-updated]').textContent=apiOnly?'API-only request failed. No saved schedule was requested or displayed.':'The live calendar and saved schedule could not be loaded.';
      $('[data-status]').textContent='Meetings are unavailable right now. Try again.';
      $('[data-retry]').hidden=false;
    } finally {
      if(mine===sequence)root.removeAttribute('aria-busy');
    }
  }
  for(const b of root.querySelectorAll('[data-view]'))b.addEventListener('click',()=>{view=b.dataset.view;load();});
  $('[data-previous]').addEventListener('click',()=>{selected=navigate(selected,view,-1);$('[data-date]').value=selected;load();});
  $('[data-next]').addEventListener('click',()=>{selected=navigate(selected,view,1);$('[data-date]').value=selected;load();});
  $('[data-today]').addEventListener('click',()=>{selected=localDate();$('[data-date]').value=selected;load();});
  $('[data-date]').addEventListener('change',e=>{if(validDate(e.target.value)){selected=e.target.value;load();}});
  $('[data-retry]').addEventListener('click',()=>load({force:true}));
  $('[data-mode]').addEventListener('change',load);
  $('[data-name]').addEventListener('change',load);
  $('[data-search]').addEventListener('input',load);
  $('[data-clear]').addEventListener('click',()=>{$('[data-mode]').value='';$('[data-search]').value='';$('[data-name]').value='';load();});
  // Refresh when returning to the tab; no periodic polling.
  // Avoid disrupting an expanded meeting's details while someone reads them.
  function refresh(){
    if(!document.hidden && !root.hasAttribute('aria-busy') && !document.querySelector('.calendar-meeting-dialog[open]'))load();
  }
  document.addEventListener('visibilitychange',refresh);
  load();
})();
