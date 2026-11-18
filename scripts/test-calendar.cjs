// node scripts/test-calendar.cjs — no network access required.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const context=vm.createContext({Intl,Date,URL:require('node:url').URL});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../theme/static/calendar.js'),'utf8'),context);
const c=context.ICRCalendar;
const meeting={mid:'one',title:'Shared meeting',startDateTime:'2026-11-12T17:00:00Z',endDateTime:'2026-11-12T18:00:00Z',calType:['AA','Al-Anon']};
assert.equal(c.localDate('2026-11-13T02:00:00Z'),'2026-11-12');
assert.equal(c.localDate('2026-07-01T03:00:00Z'),'2026-06-30');
assert.equal(c.addDays('2026-03-07',1),'2026-03-08');
assert.equal(c.addDays('2026-03-08',1),'2026-03-09');
assert.equal(c.weekStart('2026-11-12'),'2026-11-08');
assert.equal(c.validDate('2026-02-30'),false);assert.equal(c.validDate('2028-02-29'),true);
assert.equal(c.normalize([meeting,meeting]).length,1);
for(const category of ['all','aa','al-anon'])assert.equal(c.forDay([meeting],'2026-11-12',category).length,1);
assert.equal(c.forDay([meeting],'2026-11-12','other').length,0);
const overnight={...meeting,startDateTime:'2026-11-13T04:00:00Z',endDateTime:'2026-11-13T06:00:00Z'};
assert.equal(c.forDay([overnight],'2026-11-12','all').length,1);
assert.equal(c.forDay([overnight],'2026-11-13','all').length,1);
const midnight={...overnight,endDateTime:'2026-11-13T05:00:00Z'};
assert.equal(c.forDay([midnight],'2026-11-13','all').length,0);
assert.equal(c.forDay([],'2026-11-12','all').length,0);
assert.throws(()=>c.normalize({error:'failure'}));assert.throws(()=>c.normalize([{...meeting,startDateTime:'not a date'}]));
assert.equal(c.safeLink('javascript:alert(1)'),null);assert.equal(c.safeLink('https://example.org/meeting'),'https://example.org/meeting');
console.log('Passed calendar tests: Ithaca time, DST date navigation, categories, shared meetings, sorting/deduplication, overnight boundaries, invalid feed, empty feed, and safe links.');

assert.equal(c.matchesFilters({...meeting,modeType:'Hybrid',room:'Unity Room',zoomRoom:'Unity Room - Zoom'},'Hybrid','shared'),true);
assert.equal(c.matchesFilters({...meeting,modeType:'Hybrid'},'Remote',''),false);
assert.equal(c.matchesFilters(meeting,'','not found'),false);
console.log('Passed meeting format and text filters.');

assert.equal(c.viewDates('2028-02-12','month').length,29);
assert.equal(c.viewDates('2026-02-12','month').length,28);
assert.equal(c.viewDates('2026-12-12','month')[30],'2026-12-31');
assert.equal(c.navigate('2026-12-31','month',1),'2027-01-01');
assert.equal(c.navigate('2026-03-31','month',-1),'2026-02-01');
assert.equal(c.viewDates('2026-11-16','week')[0],'2026-11-15');
assert.equal(c.viewDates('2026-11-16','day').length,1);
console.log('Passed month lengths, leap years, and month/year navigation.');

const timed=(start,end)=>({...meeting,startDateTime:'2026-11-12T'+start+':00-05:00',endDateTime:'2026-11-12T'+end+':00-05:00'});
let slots=c.weekLayout([timed('09:00','10:00'),timed('09:30','10:30'),timed('10:30','11:00')],'2026-11-12');
assert.equal(slots[0].start,540);assert.equal(slots[0].end,600);
assert.equal(slots[0].lanes,2);assert.equal(slots[1].lanes,2);
assert.notEqual(slots[0].lane,slots[1].lane);assert.equal(slots[2].lanes,1);
slots=c.weekLayout([timed('09:00','10:00'),timed('09:30','11:00'),timed('10:00','10:30')],'2026-11-12');
assert.equal(slots[2].lane,slots[0].lane);assert.equal(slots[2].lanes,2);
assert.equal(c.daySegment(overnight,'2026-11-12').end,1440);
assert.equal(c.daySegment(overnight,'2026-11-13').start,0);
assert.equal(c.daySegment(overnight,'2026-11-13').end,60);
assert.equal(c.weekLayout([],'2026-11-12').length,0);
const dst={...meeting,startDateTime:'2026-11-01T01:30:00-04:00',endDateTime:'2026-11-01T01:30:00-05:00'};
assert.ok(c.daySegment(dst,'2026-11-01').end>c.daySegment(dst,'2026-11-01').start);
console.log('Passed week timeline: Ithaca positions, overlap lanes, touching intervals, overnight clipping, empty days, and repeated DST hours.');

assert.equal(c.matchesFilters(meeting,'','','Shared meeting'),true);
assert.equal(c.matchesFilters(meeting,'','','Another meeting'),false);
assert.equal(c.matchesFilters({...meeting,modeType:'Hybrid'},'Remote','','Shared meeting'),false);
assert.equal(c.matchesFilters(meeting,'','not found','Shared meeting'),false);
assert.equal(c.matchesFilters(meeting,'','',''),true);
console.log('Passed exact meeting-name filter and combined filters.');

assert.equal(c.roomLocation('Unity Room'),'Unity Room · Basement');
assert.equal(c.roomLocation('Serenity Room'),'Serenity Room · First floor');
assert.equal(c.roomLocation('Seeds of Hope Room'),'Seeds of Hope Room · Second floor');
assert.equal(c.roomLocation('Room for Improvement'),'Room for Improvement · Second floor');
assert.equal(c.roomLocation(''),'');
assert.equal(c.roomLocation(' unity room '),'unity room · Basement');
console.log('Passed physical room floor labels.');
