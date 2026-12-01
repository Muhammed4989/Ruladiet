const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {eligibleFiles, exclusions, update} = require('./sync-restart-banner');

const root = path.resolve(__dirname, '..');
const files = eligibleFiles();
assert(files.length > 100, 'Expected site-wide coverage');
for (const file of files) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  assert.equal((html.match(/<!-- site-ribbon:start -->/g) || []).length, 1, `${file}: ribbon count`);
  assert.equal((html.match(/href="\/css\/site-ribbon\.css"/g) || []).length, 1, `${file}: stylesheet count`);
  const ribbon = html.match(/<!-- site-ribbon:start -->([\s\S]*?)<!-- site-ribbon:end -->/)[1];
  assert.equal((ribbon.match(/<a\b/g) || []).length, 1, `${file}: link count`);
  assert(ribbon.includes('href="/event"'), `${file}: voting destination`);
  assert(ribbon.includes('للمشاركة في التصويت') && ribbon.includes('انقري هنا'), `${file}: invitation text`);
  assert(!html.includes('restart-banner') && !html.includes('utm_content=persistent_ribbon'), `${file}: old ribbon`);
  assert.equal(update(html), html, `${file}: ribbon out of sync`);
}
for (const file of exclusions) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  assert(!html.includes('site-ribbon') && !html.includes('restart-banner'), `${file}: should not show the ribbon`);
}
console.log(`Voting ribbon verified on ${files.length} pages`);
