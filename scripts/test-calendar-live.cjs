// node scripts/test-calendar-live.cjs — deterministic live/fallback tests.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const context=vm.createContext({Intl,Date,URL,AbortController,setTimeout,clearTimeout,console:{warn(){}}});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../theme/static/calendar.js'),'utf8'),context);
const c=context.ICRCalendar;
const meeting={mid:'one',title:'Meeting',startDateTime:'2026-11-02T23:00:00-05:00',endDateTime:'2026-11-03T01:00:00-05:00',calType:['AA'],modeType:'Remote',zoomLink:'https://example.org/join',zoomPasscode:null,privateEmail:'private@example.org'};
const saved={schemaVersion:1,startDate:'2026-11-01',endDate:'2026-12-31',updatedAt:'2026-11-01T12:00:00Z',meetings:[meeting]};
const response=data=>({ok:true,json:async()=>data});
const options={api:'https://example.org/api/retrieve/meeting',snapshotURL:'/calendar/meetings.json'};
(async()=>{
  let calls=[],clock=Date.parse('2026-11-17T12:00:00Z');
  const load=c.createScheduleLoader({...options,now:()=>clock,fetcher:async(url,options)=>{
    calls.push(url);assert.equal(options.credentials,'omit');assert.equal(options.cache,'no-store');return response([meeting]);
  }});
  let result=await load('2026-11-03','2026-11-03');
  assert.equal(result.source,'live');assert.equal(result.meetings.length,1);
  assert.equal(c.forDay(result.meetings,'2026-11-03','aa').length,1);
  assert.equal(result.meetings[0].zoomPasscode,'');assert.equal('privateEmail' in result.meetings[0],false);
  assert.equal(new URL(calls[0]).searchParams.get('startDate'),'2026-11-02');
  await load('2026-11-03','2026-11-03');assert.equal(calls.length,1);
  await load('2026-11-03','2026-11-03',{force:true});assert.equal(calls.length,2);
  clock+=60001;await load('2026-11-03','2026-11-03');assert.equal(calls.length,3);
  calls=[];await load('2026-12-01','2026-12-31');assert.equal(calls.length,2);
  for(const url of calls){const params=new URL(url).searchParams;assert.ok((Date.parse(params.get('endDate'))-Date.parse(params.get('startDate')))/86400000<=30);}
  for(const failure of [()=>{throw Error('offline');},()=>({ok:false}),()=>response({bad:'schema'}),()=>({ok:true,json:async()=>{throw SyntaxError('bad JSON');}})]){
    const fallback=c.createScheduleLoader({...options,fetcher:async url=>url===options.snapshotURL?response(saved):failure()});
    result=await fallback('2026-11-03','2026-11-03');assert.equal(result.source,'saved');assert.equal(result.updatedAt,saved.updatedAt);
  }
  let offline=false;
  const recovery=c.createScheduleLoader({...options,now:()=>clock,fetcher:async url=>{
    if(url===options.snapshotURL)return response(saved);
    if(offline)throw Error('offline');return response([]);
  }});
  assert.equal((await recovery('2026-11-03','2026-11-03')).source,'live');
  clock+=60001;offline=true;assert.equal((await recovery('2026-11-03','2026-11-03')).source,'saved');
  offline=false;assert.equal((await recovery('2026-11-03','2026-11-03')).source,'live');
  const timeout=c.createScheduleLoader({...options,timeout:5,fetcher:async(url,{signal})=>{
    if(url===options.snapshotURL)return response(saved);
    return new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(Error('timeout'))));
  }});
  assert.equal((await timeout('2026-11-03','2026-11-03')).source,'saved');
  const broken=c.createScheduleLoader({...options,fetcher:async()=>{throw Error('offline');}});
  await assert.rejects(()=>broken('2026-11-03','2026-11-03'));
  const invalidSaved=c.createScheduleLoader({...options,fetcher:async url=>url===options.snapshotURL?response({...saved,schemaVersion:999}):response(null)});
  await assert.rejects(()=>invalidSaved('2026-11-03','2026-11-03'));
  for(const apiFails of [false,true]){
    const requested=[];
    const apiOnly=c.createScheduleLoader({...options,allowFallback:false,fetcher:async url=>{
      requested.push(url);
      if(apiFails)throw Error('API unavailable');
      return response([meeting]);
    }});
    if(apiFails)await assert.rejects(()=>apiOnly('2026-11-03','2026-11-03'));
    else {const result=await apiOnly('2026-11-03','2026-11-03');assert.equal(result.source,'live');assert.equal(result.requestURLs.length,1);}
    assert.ok(requested.every(url=>url.startsWith(options.api+'/range?')));
    assert.ok(!requested.includes(options.snapshotURL));
  }
  console.log('Passed API-only demonstration: live success and failure never request saved data.');
  console.log('Passed live calendar requests, 31-day limit, overnight coverage, safe fields, caching, timeout, fallback, recovery, and total failure tests.');
})().catch(error=>{console.error(error);process.exitCode=1;});
