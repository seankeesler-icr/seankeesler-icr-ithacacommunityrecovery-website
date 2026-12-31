// Run after make html or make publish with node scripts/test-search.cjs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const records = require('../output/search-index.json');
assert.ok(!records.some(record => record.url.includes('/signage-')), 'Signage in site search');
assert.doesNotMatch(fs.readFileSync(require.resolve('../output/sitemap.xml'), 'utf8'), /\/signage-/);
const weekly = fs.readFileSync(require.resolve('../output/signage-weekly/index.html'), 'utf8');
assert.match(weekly, /<meta name="robots" content="noindex, nofollow">/i);
for (const retired of ['daily', 'morning', 'evening']) {
  assert.ok(!fs.existsSync(__dirname + '/../output/signage-' + retired), retired);
}

const context = {document: {querySelector: () => null, querySelectorAll: () => []}};
vm.runInNewContext(fs.readFileSync(require.resolve('../theme/static/site.js'), 'utf8'), context);
for (const [slug, queries] of Object.entries({
  rentals: ['rent', 'rental', 'rentals', 'renting', 'venue', 'Room hire', 'room reservation'],
  donate: ['donations'],
  volunteer: ['volunteering']
})) {
  for (const query of queries) {
    const results = context.searchPages(records, query);
    assert.ok(results[0]?.url.endsWith('/' + slug + '/'), query);
  }
}
assert.equal(context.searchPages([{title:'Current', text:'Currently', url:'/'}], 'rent').length, 0);
assert.equal(context.searchPages(records, '...').length, 0);
const sample = {title: 'Visit', text: 'Visit Directions and parking.'};
assert.equal(context.searchPreview(sample, 'parking'), 'Directions and parking.');
assert.equal(context.searchPreview(sample, 'location'), 'Directions and parking.');
const longPage = {title: 'Visit', text: 'Visit ' + 'Example text. '.repeat(30) + 'Room rentals available.'};
assert.match(context.searchPreview(longPage, 'rent'), /^….*Room rentals available\.$/);
console.log('Search tests passed');
