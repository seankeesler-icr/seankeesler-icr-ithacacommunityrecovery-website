const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
require('../theme/static/calendar.js');

class Element {
  children = [];
  append(...items) { this.children.push(...items); }
  replaceChildren(...items) { this.children = items; }
  get firstChild() { return this.children[0]; }
  setAttribute(name, value) { this[name] = value; }
}
const welcome = new Element();
const list = new Element();
const panel = {hidden:true, querySelector:() => list};
const hero = {
  dataset:{}, classList:{toggle() {}},
  querySelector:selector => selector === '.hero-copy' ? welcome : panel
};
const meeting = {
  title:'Test group', calType:['AA'], modeType:'Remote', zoomLink:'https://zoom.us/j/1',
  startDateTime:'2027-01-02T19:00:00-05:00', endDateTime:'2027-01-02T20:00:00-05:00'
};
const meetings = ICRCalendar.normalize([
  meeting, {...meeting,title:'B',modeType:'Hybrid',zoomLink:'https://zoom.us/j/2'},
  {...meeting,title:'C',zoomLink:''}, {...meeting,title:'D',modeType:'In Person'}
]);
const start = Date.parse(meeting.startDateTime);
let now = start - 660000;
let tick, ready;
vm.runInNewContext(fs.readFileSync(require.resolve('../theme/templates/home-meetings.js'),'utf8'), {
  window:{ICRCalendar:{...ICRCalendar, createScheduleLoader:() => async () => ({meetings})}},
  document:{
    querySelector:s => s === '.hero-photo' ? hero : null,
    getElementById:() => ({textContent:JSON.stringify(meetings.map(m => ({
      ...m, description:undefined, startDateTime:new Date(m.startDateTime).toISOString()
    })))}),
    createElement:() => new Element(),
    addEventListener(name, fn) { if (name === 'DOMContentLoaded') ready = fn; }
  },
  Date:class extends Date { static now() { return now; } },
  setTimeout:fn => { tick = fn; }, clearTimeout() {}, setInterval() {}
});
assert.equal(panel.hidden, true);
now = start - 600000;
tick();
assert.equal(panel.hidden, false);
const initialCard = list.firstChild;
ready();
setImmediate(() => {
  assert.equal(list.firstChild, initialCard);

  assert.equal(welcome.hidden, true);
  assert.equal(list.children.length, 3);
  const [hybrid, missing, remote] = list.children;
  assert.equal(hybrid.children[4].href, 'https://zoom.us/j/2');
  assert.equal(missing.children.length, 4);
  assert.equal(remote.children[4].href, meeting.zoomLink);
  assert.equal(remote.children[1].textContent, meeting.title);
  assert.deepEqual(remote.children[2].children.map(node => node.textContent), ['AA', 'Online']);
  assert.equal(remote.firstChild.textContent, 'Starts in 10 minutes');
  for (const minute of [0,59]) {
    now = start + minute * 60000;
    tick();
    assert.equal(list.children[2].firstChild.textContent, `In progress · ${60 - minute} min left`);
  }
  now = start + 3600000;
  tick();
  assert.equal(list.children.length, 0);
  assert.equal(welcome.hidden, false);
});
