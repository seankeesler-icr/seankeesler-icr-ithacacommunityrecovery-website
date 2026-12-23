// Keep word families explicit so unrelated words retain their meaning.
const wordFamilies = new Map();
for (const family of [
  'rent rents rented renting rental rentals',
  'donate donates donated donating donation donations',
  'volunteer volunteers volunteering volunteered',
  'meet meeting meetings',
  'room rooms', 'event events', 'gift gifts', 'venue venues',
  'reservation reservations', 'space spaces'
]) {
  const words = family.split(' ');
  for (const word of words) wordFamilies.set(word, words[0]);
}

function searchWords(text) {
  return (text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [])
    .map(word => wordFamilies.get(word) || word);
}

function searchPages(records, query) {
  const terms = [...new Set(searchWords(query))];
  if (!terms.length) return [];
  const matches = [];
  for (const record of records) {
    const slug = record.url.split('/').filter(Boolean).pop() || '';
    const fields = [record.title, slug, record.keywords || '', record.text]
      .map(field => new Set(searchWords(field)));
    const weights = [8, 6, 4, 1];
    let score = 0;
    for (const term of terms) {
      const index = fields.findIndex(field => field.has(term));
      if (index < 0) { score = 0; break; }
      score += weights[index];
    }
    if (score) matches.push({record, score});
  }
  return matches.sort((a, b) => b.score - a.score).map(match => match.record);
}

function searchPreview(record, query) {
  const text = record.text.startsWith(record.title + ' ')
    ? record.text.slice(record.title.length).trim() : record.text;
  const terms = new Set(searchWords(query));
  const match = Array.from(text.matchAll(/[\p{L}\p{N}]+/gu))
    .find(word => terms.has(searchWords(word[0])[0]));
  const start = match && match.index > 120 ? text.lastIndexOf(' ', match.index - 55) + 1 : 0;
  if (text.length <= start + 190) return (start ? '…' : '') + text.slice(start);
  const end = text.lastIndexOf(' ', start + 190);
  return (start ? '…' : '') + text.slice(start, end > start ? end : start + 190) + '…';
}

const form = document.querySelector('#search-form');
if (form) {
  const q = document.querySelector('#query');
  const status = document.querySelector('#search-status');
  const list = document.querySelector('#search-results');
  let request = 0;
  async function search() {
    const current = ++request;
    list.replaceChildren();
    const term = q.value.trim();
    if (!term) {
      status.textContent = 'Enter a word or phrase to search.';
      return;
    }
    status.textContent = 'Searching…';
    try {
      const response = await fetch((document.body.dataset.siteUrl || '') + '/search-index.json');
      if (!response.ok) throw Error();
      const records = await response.json();
      if (current !== request) return;
      const results = searchPages(records, term);
      status.textContent = results.length
        ? results.length + (results.length === 1 ? ' result found.' : ' results found.')
        : 'No results found. Check the spelling or try fewer words.';
      for (const record of results) {
        const li = document.createElement('li');
        const a = document.createElement('a');
        const p = document.createElement('p');
        a.href = record.url;
        a.textContent = record.title;
        p.textContent = searchPreview(record, term);
        li.append(a, p);
        list.append(li);
      }
    } catch {
      if (current === request) status.textContent = 'Search is unavailable. Please use the navigation or try again.';
    }
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    search();
  });
  q.value = new URLSearchParams(location.search).get('q') || '';
  if (q.value) search();
}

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
