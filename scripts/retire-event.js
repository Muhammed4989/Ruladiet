// Remove the December voting invitation from current or regenerated exports.
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');

const root = path.resolve(__dirname, '..');
const check = process.argv.includes('--check');
const pages = execFileSync('git', ['ls-files', '-z', '--', '*.html'], {cwd: root, encoding: 'utf8'})
  .split('\0').filter(file => file && !file.startsWith('content/') && file !== 'event.html');
const menuPattern = /<nav\b[^>]*\bid="nav"[^>]*>[\s\S]*?<\/nav>/gi;
const eventItem = /<li><a href="\/event" class="nav-link"[^>]*>[^<]*<\/a><\/li>(?:\r?\n[ \t]*)?/;
const votingRibbon = /<!-- site-ribbon:start --><aside class="site-ribbon"[^>]*><a class="site-ribbon__link" href="\/event">[\s\S]*?<\/a><\/aside><!-- site-ribbon:end -->/;
const stylesheet = '<link rel="stylesheet" href="/css/site-ribbon.css">';
let changed = 0;

for (const file of [...pages, 'build-course-pages-v2.js']) {
  const target = path.join(root, file);
  // Preserve the bytes of legacy Arabic exports, including their line endings.
  const before = fs.readFileSync(target, 'latin1');
  let after = before.replace(menuPattern, menu => menu.replace(eventItem, ''));
  if (votingRibbon.test(after)) {
    after = after.replace(votingRibbon, '').replace(stylesheet, '');
  }
  if (after === before) continue;
  changed++;
  if (!check) fs.writeFileSync(target, after, 'latin1');
}

console.log((check ? 'Files still showing the voting invitation: ' : 'Files updated: ') + changed);
if (check && changed) process.exitCode = 1;
