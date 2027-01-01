// Run the calendar against a small DOM with deliberately delayed network responses.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const script = fs.readFileSync(require.resolve('../theme/static/calendar.js'), 'utf8');
const tick = () => new Promise(resolve => setImmediate(resolve));
const response = value => ({ok:true, json:async () => value});
const saved = {
  schemaVersion:1, updatedAt:'2026-12-22T13:00:00Z', startDate:'2026-12-01', endDate:'2026-12-31',
  meetings:[22,23].map(day => ({
    mid:String(day), title:'Meeting '+day, calType:['AA'], modeType:'Remote',
    startDateTime:'2026-12-'+day+'T10:00:00-05:00', endDateTime:'2026-12-'+day+'T11:00:00-05:00'
  }))
};
class Node {
  children=[]; dataset={}; style={}; value=''; classList={add(){}};
  focus(){this.focused=true;}
  querySelector(){return null;}
  get firstChild(){return this.children[0];}
  get firstElementChild(){return this.firstChild;}
  append(...items){this.children.push(...items);}
  prepend(...items){this.children.unshift(...items);}
  replaceChildren(...items){this.children=items;}
  setAttribute(key,value){this[key]=value;}
  removeAttribute(key){delete this[key];}
  addEventListener(key,fn){this[key]=fn;}
  text(separator=' '){return [this.textContent,...this.children.map(child=>typeof child==='string'?child:child.text(separator))].join(separator);}
}
function visit({time='2026-12-23T05:00:01Z', query='', snapshot=saved, category='all'}={}) {
  const root=new Node(), nodes={}, requests=[];
  root.dataset={updated:saved.updatedAt,builtDay:'2026-12-22',category,snapshot:'/saved',api:'https://example.org'};
  const get=key=>nodes[key] ||= new Node();
  root.querySelector=selector=>get(selector.replace(/^\[data-|\]$/g,''));
  root.querySelectorAll=()=>[];
  get('meetings').append(Object.assign(new Node(),{textContent:'Embedded 22'}));
  const document={querySelector:()=>root,createElement:()=>new Node(),createDocumentFragment:()=>new Node(),addEventListener(){}};
  const fetch=url=>url==='/saved'?Promise.resolve(response(snapshot)):
    new Promise(resolve=>requests.push(value=>resolve(value?response(value):{ok:false})));
  class Clock extends Date { constructor(value=time){super(value);} }
  vm.runInNewContext(script,{document,location:{href:'https://example.org/calendar/'+query},history:{replaceState(){}},
    fetch,URL,Date:Clock,Intl,AbortController,setTimeout,clearTimeout,console:{warn(){}}});
  return {get, requests, list:()=>get('meetings').text()};
}
(async()=>{
  const before=visit({time:'2026-12-23T04:59:59Z'});
  assert.match(before.list(),/Embedded 22/);
  assert.equal(before.get('updated').hidden,true);
  assert.match(before.get('status').textContent,/All times Eastern/);
  before.requests[0](null);await tick();
  assert.match(before.list(),/Embedded 22/);
  assert.match(before.get('updated').textContent,/outdated/);

  // A saved preview and equivalent live response must keep the same DOM.
  for(const view of ['day','week','month']){
    const stable=visit({query:'?view='+view});
    await tick();
    const preview=stable.get('meetings').firstChild;
    const count=stable.get('status').textContent;
    assert.match(count,/All times Eastern/);
    assert.ok(preview);
    assert.equal(stable.get('updated').hidden,true);
    const live=saved.meetings.map(m=>({...m,startDateTime:new Date(m.startDateTime).toISOString()}));
    stable.requests.forEach(finish=>finish(live));
    await tick();
    assert.equal(stable.get('meetings').firstChild,preview);
    assert.equal(stable.get('updated').hidden,true);
    assert.equal(stable.get('status').textContent,count);
    stable.get('retry').click();
    assert.equal(stable.get('status').textContent,count);
    assert.equal(stable.get('meetings').firstChild,preview);
    stable.requests.forEach(finish=>finish(live.map(m=>({...m,title:'Changed meeting'}))));
    await tick();
    assert.match(stable.list(),/Changed meeting/);
  }

  const after=visit();
  assert.match(after.get('heading').textContent,/December 23/);
  assert.doesNotMatch(after.list(),/22/);
  assert.match(after.get('status').textContent,/Loading/);
  await tick();
  assert.match(after.list(),/Meeting 23/);
  assert.match(after.get('meetings').text(''), /AA Online/);
  assert.doesNotMatch(after.list(),/Meeting 22/);
  after.requests[0](null);await tick();
  assert.match(after.get('updated').textContent,/outdated/);
  assert.equal(after.get('retry').hidden,false);
  after.get('retry').click();await tick();
  after.requests[1]([]);await tick();
  assert.doesNotMatch(after.list(),/Meeting 23/);
  assert.equal(after.get('retry').hidden,true);

  const empty=after.get('meetings').firstChild.firstChild.firstChild;
  assert.equal(empty.children[1].textContent,'View this week');
  empty.children[1].click();
  assert.equal(after.get('filters').hidden,false);
  after.requests[2]([]);await tick();
  assert.match(after.list(),/Ithaca time/);

  for(const view of ['day','week','month']){
    const partial=visit({query:'?view='+view,snapshot:{...saved,endDate:'2026-12-22'}});
    await tick();
    assert.equal(partial.get('meetings').children.length,0);
    partial.requests.forEach(finish=>finish(null));await tick();
    assert.match(partial.get('status').textContent,/unavailable/);
    assert.equal(partial.get('retry').hidden,false);
  }
  for(const view of ['week','month']){
    const full=visit({query:'?view='+view});
    await tick();
    assert.match(full.list(),/Meeting 23/);
    full.requests.forEach(finish=>finish([]));await tick();
    assert.equal(full.get('retry').hidden,true);
  }
  const evening = {...saved.meetings[0], mid:'late', title:'Evening group', calType:['Other'],
    startDateTime:'2026-12-24T17:30:00-05:00', endDateTime:'2026-12-24T19:00:00-05:00'};
  const other = visit({query:'?view=week&date=2026-12-24', category:'other',
    snapshot:{...saved,meetings:[...saved.meetings,evening]}});
  await tick();
  assert.match(other.list(),/5 PM/);
  assert.doesNotMatch(other.list(),/7 AM|4 PM|7 PM/);
  other.requests[0]([{...evening,startDateTime:'2026-12-24T16:00:00-05:00'}]);
  await tick();
  assert.match(other.list(),/4 PM/);
  assert.doesNotMatch(other.list(),/7 AM/);
  const noon = {...evening,mid:'noon',startDateTime:'2026-12-23T12:00:00-05:00',
    endDateTime:'2026-12-23T13:00:00-05:00'};
  const compact=visit({query:'?view=week', snapshot:{...saved,meetings:[noon,evening]}});
  await tick();
  assert.match(compact.list(),/4 hr gap/);
  assert.doesNotMatch(compact.list(),/\b[1-4] PM/);
  const grid=compact.get('meetings').firstChild.firstChild.firstChild;
  assert.equal(grid.children[8].style.height,'264px');
  const event=grid.children[13].children.find(child=>child.className==='calendar-week-event');
  assert.equal(event.style.top,'144px'); // noon hour, gap and 30 minutes
  assert.equal(event.style.height,'120px');
  compact.requests[0]([noon,evening,{...noon,mid:'long',endDateTime:'2026-12-23T17:15:00-05:00'}]);
  await tick();
  assert.doesNotMatch(compact.list(),/hr gap/);
  assert.match(compact.list(),/3 PM/);
  const race=visit();
  race.get('previous').click();
  assert.match(race.list(),/Embedded 22/);
  race.requests[0](saved.meetings);await tick();
  assert.match(race.list(),/Embedded 22/);
  race.requests[1](saved.meetings);await tick();
  assert.match(race.list(),/Meeting 22/);
  assert.doesNotMatch(race.list(),/Meeting 23/);
  console.log('Passed Eastern midnight, range matching, fallback, retry and navigation races.');
})().catch(error=>{console.error(error);process.exitCode=1;});
