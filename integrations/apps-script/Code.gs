/** Native Pelican forms -> private ICR outreach log + notification.
 * Set Script Properties as described in README.md before deploying.
 * No credentials, recipients, or spreadsheet data are shipped to Pelican.
 */
const ROUTES = {
  contact: {sheet: 'Info Requests', recipient: 'CONTACT_RECIPIENT', messageRequired: true},
  rentals: {sheet: 'Rental Requests', recipient: 'RENTALS_RECIPIENT', messageRequired: false},
  volunteer: {sheet: 'Volunteer Request', recipient: 'VOLUNTEER_RECIPIENT', messageRequired: true}
};
const HEADERS = ['Date and Time', 'First Name', 'Last Name', 'Email', 'Phone', 'Message', 'Board Member Responded', 'Board Notes', 'Website Submission ID', 'Website Notification Status'];

// Run once manually. Checks existing columns before adding tracking headers.
function setup() {
  const props = PropertiesService.getScriptProperties();
  const book = SpreadsheetApp.openById(requiredProperty_(props, 'SPREADSHEET_ID'));
  Object.keys(ROUTES).forEach(kind => {
    requiredProperty_(props, ROUTES[kind].recipient);
    const sheet = book.getSheetByName(ROUTES[kind].sheet);
    if (!sheet) throw new Error('Missing destination tab: ' + ROUTES[kind].sheet);
    const actual = sheet.getRange(1, 1, 1, 10).getValues()[0];
    HEADERS.forEach((name, i) => {
      if ((i < 8 && actual[i] !== name) || (i >= 8 && actual[i] && actual[i] !== name)) {
        throw new Error('Unexpected header in ' + sheet.getName() + ' column ' + (i + 1));
      }
    });
    // Do not overwrite existing data in the tracking columns.
    if (actual.slice(8).some(v => !v) && sheet.getLastRow() > 1 &&
        sheet.getRange(2, 9, sheet.getLastRow() - 1, 2).getValues().flat().some(v => v !== '')) {
      throw new Error('Tracking columns contain data without matching headers.');
    }
    sheet.getRange(1, 9, 1, 2).setValues([HEADERS.slice(8)]);
  });
  requiredProperty_(props, 'ALLOWED_ORIGINS');
}

function doPost(e) {
  const p = e && e.parameter || {};
  const props = PropertiesService.getScriptProperties();
  const origins = (props.getProperty('ALLOWED_ORIGINS') || '').split(',').map(v => v.trim());
  const origin = origins.includes(p.origin) ? p.origin : '';
  const id = /^[a-f0-9-]{36}$/i.test(p.request_id || '') ? p.request_id : '';
  let ok = false;
  let lock;
  try {
    const route = ROUTES[p.kind];
    if (!origin || !id || !route || p.website) throw new Error('Invalid submission.');
    const data = validate_(p, route);
    const recipient = requiredProperty_(props, route.recipient);
    const book = SpreadsheetApp.openById(requiredProperty_(props, 'SPREADSHEET_ID'));
    lock = LockService.getScriptLock();
    lock.waitLock(15000);
    const sheet = book.getSheetByName(route.sheet);
    if (!sheet || sheet.getRange(1, 1, 1, 10).getValues()[0].join('|') !== HEADERS.join('|')) {
      throw new Error('Run setup and verify destination headers.');
    }
    const match = sheet.getRange('I:I').createTextFinder(id).matchEntireCell(true).findNext();
    if (match) {
      // A timed-out retry confirms the original row without duplicating it.
      ok = true;
    } else {
      // A basic throttle supplements the honeypot, not a substitute for
      // CAPTCHA/edge rate limiting if the public endpoint attracts abuse.
      const cache = CacheService.getScriptCache();
      const key = Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, data.email.toLowerCase()));
      if (cache.get(key)) throw new Error('Please wait before sending another inquiry.');
      const row = sheet.getLastRow() + 1;
      sheet.getRange(row, 1, 1, 10).setValues([[new Date(), safeCell_(data.first_name), safeCell_(data.last_name), safeCell_(data.email), safeCell_(data.phone), safeCell_(data.message), '', '', id, 'PENDING']]);
      SpreadsheetApp.flush();
      ok = true; // A confirmation means the inquiry is durably logged.
      cache.put(key, '1', 60);
      try {
        MailApp.sendEmail({to: recipient, replyTo: data.email,
          subject: 'ICR ' + p.kind + ' inquiry',
          body: 'A new ' + p.kind + ' inquiry has been saved.\n\n' +
            'Name: ' + data.first_name + ' ' + data.last_name + '\nEmail: ' + data.email + '\nPhone: ' + data.phone + '\n\n' + data.message +
            '\n\nReview the private outreach log: ' + book.getUrl() + '#gid=' + sheet.getSheetId()});
        sheet.getRange(row, 10).setValue('SENT');
      } catch (notificationError) {
        // Do not discard a saved inquiry or encourage duplicate submissions.
        sheet.getRange(row, 10).setValue('FAILED — check Apps Script executions');
        console.error('Notification failed for submission ' + id);
      }
    }
  } catch (error) {
    console.error('Inquiry processing failed; check configuration and execution status.');
  } finally {
    if (lock && lock.hasLock()) lock.releaseLock();
  }
  return confirmation_(origin, id, ok);
}

function validate_(p, route) {
  const data = {};
  const limits = {first_name: 100, last_name: 100, email: 254, phone: 50, message: 5000};
  Object.keys(limits).forEach(key => {
    const value = String(p[key] || '').trim();
    if (value.length > limits[key]) throw new Error('Field too long.');
    data[key] = value;
  });
  if (!data.first_name || !data.last_name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) || /[\r\n]/.test(data.email) || (route.messageRequired && !data.message)) {
    throw new Error('Required fields missing or invalid.');
  }
  return data;
}
function safeCell_(value) { return /^[\s]*[=+@-]/.test(value) ? "'" + value : value; }
function requiredProperty_(props, name) {
  const value = props.getProperty(name);
  if (!value) throw new Error('Missing Script Property: ' + name);
  return value;
}
function confirmation_(origin, id, ok) {
  const payload = JSON.stringify({type: 'icr-inquiry-result', requestId: id, ok: ok}).replace(/</g, '\\u003c');
  const target = JSON.stringify(origin).replace(/</g, '\\u003c');
  const message = ok ? 'Thank you. ICR has received your inquiry.' : 'We could not confirm your inquiry. Please return to the site and try again, or call 607-216-8754.';
  // HTML Service runs in a nested Google sandbox. Send only receipt status,
  // never personal data, to the exact configured website origin.
  return HtmlService.createHtmlOutput('<!doctype html><html><body><p>' + message + '</p>' +
    (origin ? '<script>window.top.postMessage(' + payload + ',' + target + ');</script>' : '') + '</body></html>')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
