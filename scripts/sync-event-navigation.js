// Add the event to the shared menu after Home, including the course builder template.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const item = '<li><a href="/event" class="nav-link" aria-label="الفعالية – رحلة المرأة والصحة">الفعالية</a></li>';
const menuPattern = /<nav\b[^>]*\bid="nav"[^>]*>[\s\S]*?<\/nav>/gi;
const homePattern = /(<li>\s*<a\b[^>]*\bhref="\/"[^>]*>[\s\S]*?<\/a>\s*<\/li>)(\r?\n[ \t]*)?/i;
const pages = execFileSync('git', ['ls-files', '-z', '--', '*.html'], { cwd: root, encoding: 'utf8' })
  .split('\0').filter(file => file && !file.startsWith('content/'));

// Match ASCII markup byte-for-byte. Some legacy exports contain non-text bytes.
const itemBytes = Buffer.from(item, 'utf8').toString('latin1');
let changed = 0;
for (const file of [...pages, 'build-course-pages-v2.js']) {
  const filename = path.join(root, file);
  const before = fs.readFileSync(filename, 'latin1');
  const after = before.replace(menuPattern, menu => {
    if (/\bhref="\/event"/.test(menu)) return menu;
    if (!homePattern.test(menu)) throw new Error('Home link missing in main menu: ' + file);
    return menu.replace(homePattern, (_, home, gap = '') => home + gap + itemBytes + gap);
  });
  if (after !== before) {
    fs.writeFileSync(filename, after, 'latin1');
    changed++;
  }
}
console.log(`Updated the event menu link in ${changed} files.`);
