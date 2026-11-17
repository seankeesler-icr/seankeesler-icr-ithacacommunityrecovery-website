// Run with Node: node scripts/test-inquiries.cjs. No Google calls or email sent.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const headers = ['Date and Time','First Name','Last Name','Email','Phone','Message','Board Member Responded','Board Notes','Website Submission ID','Website Notification Status'];
const rows = [headers.slice()];
let mailCount = 0, failMail = false;
const sheet = {
  getName: () => 'Rental Requests', getSheetId: () => 926778295,
  getLastRow: () => rows.length,
  getRange: (r,c,n,m) => r === 'I:I' ? {createTextFinder: id => ({matchEntireCell: () => ({findNext: () => rows.slice(1).find(row=>row[8]===id) || null})})} : {
    getValues: () => rows.slice(r-1,r-1+(n||1)).map(row=>row.slice(c-1,c-1+(m||1))),
    setValues: data => data.forEach((row,i) => { rows[r-1+i] ||= []; row.forEach((value,j)=>rows[r-1+i][c-1+j]=value); }),
    setValue: value => {rows[r-1][c-1]=value;}
  }
};
const props = {SPREADSHEET_ID:'private-test-id',CONTACT_RECIPIENT:'test@example.org',RENTALS_RECIPIENT:'test@example.org',VOLUNTEER_RECIPIENT:'test@example.org',ALLOWED_ORIGINS:'http://localhost:8000'};
const cached = new Map();
const context = vm.createContext({
  console:{error:()=>{}},
  PropertiesService:{getScriptProperties:()=>({getProperty:key=>props[key]})},
  SpreadsheetApp:{openById:()=>({getSheetByName:()=>sheet,getUrl:()=> 'https://example.org/private-sheet'}),flush:()=>{}},
  LockService:{getScriptLock:()=>({waitLock:()=>{},hasLock:()=>true,releaseLock:()=>{}})},
  CacheService:{getScriptCache:()=>({get:key=>cached.get(key),put:(key,value)=>cached.set(key,value)})},
  Utilities:{DigestAlgorithm:{SHA_256:'sha256'},computeDigest:(_,s)=>s,base64EncodeWebSafe:s=>s},
  MailApp:{sendEmail:()=>{if(failMail)throw Error('quota');mailCount++;}},
  HtmlService:{XFrameOptionsMode:{ALLOWALL:'all'},createHtmlOutput:html=>({html,setXFrameOptionsMode(){return this;}})}
});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../integrations/apps-script/Code.gs'),'utf8'),context);
const first = {kind:'rentals',request_id:'11111111-1111-4111-8111-111111111111',origin:'http://localhost:8000',first_name:'=Formula',last_name:'Tester',email:'test@example.org',phone:'',message:'',website:''};
function post(p){return context.doPost({parameter:p}).html;}
assert.match(post(first), /"ok":true/);
assert.equal(rows.length,2);assert.equal(mailCount,1);
assert.equal(rows[1][1],"'=Formula");assert.equal(rows[1][6],'');assert.equal(rows[1][7],'');assert.equal(rows[1][9],'SENT');
assert.match(post(first), /"ok":true/);assert.equal(rows.length,2);assert.equal(mailCount,1);
assert.match(post({...first,kind:'contact',request_id:'22222222-2222-4222-8222-222222222222'}), /"ok":false/);
assert.match(post({...first,email:'bad'}), /"ok":false/);
assert.match(post({...first,website:'spam'}), /"ok":false/);
assert(!post({...first,origin:'https://wrong.example.org'}).includes('postMessage'));
failMail=true;
assert.match(post({...first,email:'second@example.org',request_id:'33333333-3333-4333-8333-333333333333'}), /"ok":true/);
assert.equal(rows.length,3);assert.match(rows[2][9],/^FAILED/);
assert.match(post({...first,email:'third@example.org',message:'<script>alert(1)</script>',request_id:'44444444-4444-4444-8444-444444444444'}), /"ok":true/);
assert(!post(first).includes('=Formula'));
console.log('Passed: validation, saved receipts, idempotency, board columns, formula escaping, origin routing, and preserved rows on notification failure.');
