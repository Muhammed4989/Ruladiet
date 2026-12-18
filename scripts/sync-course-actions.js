'use strict';
// Keep the public course pages and the legacy generator on the same verified links.
const fs = require('node:fs');
const path = require('node:path');
const waitlist = require('../content/emotional-waitlist.json');
const root = path.resolve(__dirname, '..');
const login = 'https://course.ruladiet.com/login';
const emotional = 'الأكل-العاطفي.html';
const checkout = {
  'المسار-الصحي.html': 'https://course.ruladiet.com/6620a235',
  'تكيس-المبايض.html': 'https://course.ruladiet.com/25bf7823',
  [emotional]: waitlist.checkout,
  'رحلة-التغيير.html': 'https://course.ruladiet.com/a52dc038'
};
const training = 'رحلتك-إلى-عميلك-الأول.html';
const help = '<details class="access-help"><summary>كيف أدخل إلى دورتي؟</summary>' +
  '<p>افتحي <a href="' + login + '">صفحة الدخول</a> واستخدمي نفس البريد الذي سجّلتِ به. إذا ظهرت الصفحة بالإنكليزية، افتحي قائمة اللغة أعلى الصفحة واختاري «عربي».</p>' +
  '<p>نسيتِ كلمة المرور أو لم تصلكِ رسالة الدخول؟ <a href="https://course.ruladiet.com/restore-password">اطلبي رابط استعادة كلمة المرور</a> وتحقّقي من البريد غير المرغوب فيه. إذا لم تظهر دورتكِ، <a href="mailto:info@ruladiet.com">راسلي الفريق</a> من بريد التسجيل دون مشاركة كلمة المرور.</p></details>';
const sheet = '<link rel="stylesheet" href="/css/course-actions.css">';

function courseActions(html, file) {
  if (!html.includes(sheet)) html = html.replace('</head>', sheet + '</head>');
  html = html.replace(/<details class="access-help">[\s\S]*?<\/details>/g, '');
  if (file === 'الدورات.html') {
    return html.replace(/<p class="page-desc">[^<]*<\/p>/, m => m + help);
  }
  if (file === training) {
    return html.replace(/<div class="pc-actions">[\s\S]*?<\/div>/, m => m + help);
  }
  const url = checkout[file];
  if (!url || !html.includes('class="hero-meta"')) throw Error('Unexpected course template: ' + file);
  if (!html.includes('href="' + login + '"')) {
    html = html.replace(/(<ul class="nav-list">[\s\S]*?)(\s*<\/ul>)/,
      '$1<li><a class="nav-link student-login" href="' + login + '">دخول المشتركات</a></li>$2');
  }
  const free = file === 'رحلة-التغيير.html';
  const waiting = file === emotional;
  const amount = waiting ? waitlist.priceUsd : free ? 0 : Number(html.match(/"price"\s*:\s*"?([\d.]+)/)?.[1]);
  if (!free && !(amount > 0)) throw Error('Missing course price: ' + file);
  const label = free ? 'سجّلي مجاناً' : waiting ? 'ادفعي ' + amount + '$ وانضمي لقائمة الانتظار' : 'سجّلي الآن · ' + amount + ' دولار';
  const terms = waiting ? '<p class="wait-terms">الجلسات لا تبدأ فور الدفع. <a href="/الإسترجاع#waiting-list">تفاصيل قائمة الانتظار</a></p>' : '';
  const action = '<div class="course-action"><a href="' + url + '" class="btn-accent">' + label + '</a>' + terms + '</div>';
  html = html.replace(/<div class="course-action">[\s\S]*?<\/div>/g, '');
  html = html.replace(/<div class="hero-meta">[\s\S]*?<\/div>/, m => m + action + help);
  if (waiting) html = html.replace(/\x00+$/, '');
  return html;
}

if (require.main === module) {
  for (const name of [...Object.keys(checkout), training, 'الدورات.html']) {
    const file = path.join(root, name === 'الدورات.html' ? '' : 'course', name);
    const before = fs.readFileSync(file, 'utf8');
    const after = courseActions(before, name);
    if (!after.includes(help) || !after.includes(sheet)) throw Error('Missing help: ' + name);
    if (after !== before) fs.writeFileSync(file, after);
  }
}
module.exports = {courseActions, checkout};
