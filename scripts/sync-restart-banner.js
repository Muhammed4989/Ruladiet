// Keep the fixed voting invitation in public page exports after regeneration.
const fs = require('node:fs');
const path = require('node:path');
const {allFooterFiles} = require('./sync-footer');

const root = path.resolve(__dirname, '..');
const start = '<!-- site-ribbon:start -->';
const end = '<!-- site-ribbon:end -->';
const stylesheet = '<link rel="stylesheet" href="/css/site-ribbon.css">';
const banner = `${start}<aside class="site-ribbon" aria-label="التصويت في فعالية رحلة المرأة والصحة"><a class="site-ribbon__link" href="/event"><span class="site-ribbon__message">للمشاركة في التصويت</span> <span class="site-ribbon__button">انقري هنا <span aria-hidden="true">←</span></span></a></aside>${end}`;
const exclusions = ['404.html', 'شكر-للشراء.html', 'course/شراء-المسار-الصحي.html', 'event.html'];

function update(html) {
  if (!/<body\b[^>]*>/i.test(html) || !/<\/head>/i.test(html)) throw new Error('Missing document structure');

  // Older exports can still carry the previous ribbon and countdown script.
  let result = html
    .replaceAll('<!-- restart-banner:start -->', start)
    .replaceAll('<!-- restart-banner:end -->', end)
    .replaceAll('<link rel="stylesheet" href="/css/restart-banner.css">', stylesheet)
    .replaceAll('<script src="/js/restart-banner.js" defer></script>', '');

  const starts = result.split(start).length - 1;
  const ends = result.split(end).length - 1;
  if (starts !== ends || starts > 1 || (starts && result.indexOf(end) < result.indexOf(start))) {
    throw new Error('Incomplete or duplicate site ribbon');
  }
  if (starts) {
    result = result.slice(0, result.indexOf(start)) + banner + result.slice(result.indexOf(end) + end.length);
  } else {
    result = result.replace(/<body\b[^>]*>/i, match => match + banner);
  }
  if (!result.includes(stylesheet)) result = result.replace(/<\/head>/i, stylesheet + '</head>');
  return result;
}

function eligibleFiles() {
  return allFooterFiles().filter(file => !exclusions.includes(file));
}

function run(check = false) {
  const files = eligibleFiles();
  const changed = [];
  for (const file of files) {
    const full = path.join(root, file);
    const before = fs.readFileSync(full, 'utf8');
    const after = update(before);
    if (before !== after) {
      changed.push(file);
      if (!check) fs.writeFileSync(full, after, 'utf8');
    }
  }
  console.log(`${check ? 'Out of sync' : 'Updated'}: ${changed.length} of ${files.length} site pages`);
  if (check && changed.length) process.exitCode = 1;
  return changed;
}

if (require.main === module) run(process.argv.includes('--check'));
module.exports = {update, eligibleFiles, exclusions, run};
