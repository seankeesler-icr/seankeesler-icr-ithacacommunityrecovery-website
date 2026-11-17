const form=document.querySelector('#search-form');
if(form){const q=document.querySelector('#query'),status=document.querySelector('#search-status'),list=document.querySelector('#search-results');const search=async()=>{list.replaceChildren();const term=q.value.trim().toLowerCase();if(!term)return;status.textContent='Searching…';try{const response=await fetch((document.body.dataset.siteUrl || '') + '/search-index.json');if(!response.ok)throw Error();const records=await response.json();const results=records.filter(r=>(r.title+' '+r.text).toLowerCase().includes(term));status.textContent=results.length+' result'+(results.length===1?'':'s')+' found.';for(const r of results){const li=document.createElement('li'),a=document.createElement('a'),p=document.createElement('p');a.href=r.url;a.textContent=r.title;p.textContent=r.text.slice(0,190)+'…';li.append(a,p);list.append(li)}}catch{status.textContent='Search is unavailable. Please use the navigation or try again.'}};form.addEventListener('submit',e=>{e.preventDefault();search()});q.value=new URLSearchParams(location.search).get('q')||'';if(q.value)search()}

// Normal HTML form POST avoids relying on cross-origin fetch/CORS support.
// Apps Script acknowledges the saved row via postMessage from its sandbox.
for (const inquiry of document.querySelectorAll('.inquiry-form')) {
  const status = inquiry.querySelector('.form-status');
  const button = inquiry.querySelector('button[type="submit"]');
  const fields = inquiry.elements;
  let pending = false, timer, requestId = '';
  if (inquiry.dataset.connected === 'true') button.disabled = false;
  const frame = document.createElement('iframe');
  frame.name = 'inquiry-response-' + crypto.randomUUID();
  frame.hidden = true;
  frame.title = 'Inquiry submission response';
  inquiry.after(frame);
  function show(message, state) {
    status.textContent = message;
    status.dataset.state = state;
    status.focus();
  }
  inquiry.addEventListener('input', () => { if (!pending) requestId = ''; });
  inquiry.addEventListener('submit', event => {
    if (pending || inquiry.dataset.connected !== 'true') { event.preventDefault(); return; }
    if (!inquiry.checkValidity()) { event.preventDefault(); inquiry.reportValidity(); return; }
    requestId ||= crypto.randomUUID();
    fields.namedItem('request_id').value = requestId;
    fields.namedItem('origin').value = location.origin;
    inquiry.target = frame.name;
    pending = true;
    button.disabled = true;
    inquiry.setAttribute('aria-busy', 'true');
    status.textContent = 'Sending your inquiry…';
    timer = setTimeout(() => {
      pending = false;
      button.disabled = false;
      inquiry.removeAttribute('aria-busy');
      show('We could not confirm receipt. Your details are still here. You can retry without editing, or call 607-216-8754 to check whether your inquiry arrived.', 'error');
    }, 45000);
  });
  window.addEventListener('message', event => {
    // Google HTML Service executes inside a nested sandbox, so source is not
    // the outer iframe. Validate its origin and this submission’s random ID.
    if (!/^https:\/\/(?:script\.google\.com|[a-z0-9-]+\.googleusercontent\.com)$/.test(event.origin)) return;
    const data = event.data;
    if (!data || data.type !== 'icr-inquiry-result' || data.requestId !== requestId || !requestId) return;
    clearTimeout(timer);
    pending = false;
    inquiry.removeAttribute('aria-busy');
    button.disabled = false;
    if (data.ok === true) {
      inquiry.reset();
      requestId = '';
      show('Thank you. Your inquiry has been received by ICR. A volunteer will follow up using the contact details you provided.', 'success');
    } else {
      show('Your inquiry could not be confirmed. Please check your details and try again, or call 607-216-8754.', 'error');
    }
  });
}
