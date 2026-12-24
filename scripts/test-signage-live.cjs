// Offline integration tests for the TV display's shared browser cache.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const store = new Map();
const localStorage = {getItem: k => store.get(k), setItem: (k, v) => store.set(k, v)};
const context = vm.createContext({Intl, Date, URL, AbortController, setTimeout, clearTimeout, localStorage});
for (const name of ['calendar','signage-live']) {
  vm.runInContext(fs.readFileSync(require.resolve('../theme/static/' + name + '.js'), 'utf8'), context);
}
const api = 'https://example.org/meetings';
let clock = Date.parse('2026-12-24T09:00:00-05:00');
const morning = {
  mid:'one', title:'Example', startDateTime:'2026-12-24T09:00:00-05:00',
  endDateTime:'2026-12-24T10:00:00-05:00', calType:['AA'], room:'Unity Room', modeType:'Hybrid',
  zoomLink:'https://example.org/private', zoomPasscode:'private', description:'private',
  isRecurring:true, recurrencePattern:{type:'weekly',daysOfWeek:['Wednesday','Monday','Friday','Tuesday','Thursday']}
};
const afternoon = {...morning, mid:'two', startDateTime:'2026-12-24T13:00:00-05:00',
  endDateTime:'2026-12-24T14:00:00-05:00', isRecurring:false};
const yesterday = {...morning, startDateTime:'2026-12-23T23:00:00-05:00', endDateTime:'2026-12-24T01:00:00-05:00'};
let feed = [afternoon, yesterday, morning], calls = 0, last;
const fetcher = async () => {
  calls++;
  if (feed === null) throw Error('offline');
  return {ok:true, json:async () => feed};
};
const create = period => context.ICRSignageLive.create({
  period, api, fetcher, now:()=>clock, update(day,rows,saved){ last={day,rows,saved}; }
});
(async () => {
  const daily = create('daily');
  await Promise.all([daily(),daily()]);
  assert.equal(calls,1);
  assert.equal(last.rows.length,2);
  assert.equal(last.rows[0].recurrence,'Weekdays');
  assert.doesNotMatch([...store.values()][0],/private|zoom|description|mid"/i);
  await create('morning')();
  assert.equal(last.rows.length,1);
  assert.equal(last.rows[0].startMs,Date.parse(morning.startDateTime));
  await create('evening')();
  assert.equal(last.rows.length,1);
  assert.equal(last.rows[0].recurrence,'One-time event');
  assert.equal(calls,1);
  clock += 900000;
  feed = [{...morning,room:'Serenity Room'}];
  await daily();
  assert.equal(last.rows[0].room,'Serenity Room');
  clock += 900000;
  feed = null;
  await daily();
  assert.equal(last.saved,true);
  assert.equal(last.rows[0].room,'Serenity Room');
  clock += 60000;
  feed = [];
  await daily();
  assert.equal(last.saved,false);
  assert.equal(last.rows.length,0);
  clock = Date.parse('2026-12-25T00:00:01-05:00');
  feed = [{title:'malformed'}];
  await daily();
  assert.equal(last.day,'2026-12-25');
  assert.equal(last.saved,true);
  assert.equal(last.rows,undefined);
  clock = Date.parse('2026-12-27T12:00:00-05:00');
  const weekly = create('weekly');
  feed = [
    {...morning, title:"Sunday Women's Group", startDateTime:'2026-12-27T11:00:00-05:00', endDateTime:'2026-12-27T12:00:00-05:00'},
    {...morning, title:'Progress Not Perfection', startDateTime:'2027-01-02T10:30:00-05:00', endDateTime:'2027-01-02T11:30:00-05:00'},
    {...afternoon, modeType:'Remote', startDateTime:'2026-12-28T14:00:00-05:00', endDateTime:'2026-12-28T15:00:00-05:00'},
    {...morning, title:'New Monday evening', startDateTime:'2027-01-04T19:00:00-05:00', endDateTime:'2027-01-04T20:00:00-05:00'},
    {...morning, startDateTime:'2026-12-19T09:00:00-05:00', endDateTime:'2026-12-19T10:00:00-05:00'}
  ];
  await weekly();
  assert.equal(last.day,'2026-12-27');
  assert.deepEqual(Array.from(last.rows, m=>m.title), ["Sunday Women's Group", 'Progress Not Perfection']);
  clock = Date.parse('2026-12-28T23:59:59-05:00');
  await weekly();
  assert.deepEqual(Array.from(last.rows, m=>m.title), ['Progress Not Perfection']);
  clock += 2000; // Tuesday in Ithaca, still within the prior cache's 15-minute TTL.
  await weekly();
  assert.equal(last.day,'2026-12-29');
  assert.deepEqual(Array.from(last.rows, m=>m.title), ['Progress Not Perfection', 'New Monday evening']);
  context.localStorage = undefined;
  feed = [];
  await create('daily')();
  assert.equal(last.saved,false);
  console.log('Live signage tests passed');
})().catch(error=>{console.error(error); process.exitCode=1;});
