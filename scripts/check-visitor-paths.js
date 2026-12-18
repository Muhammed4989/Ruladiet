'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { checkout, courseActions } = require('./sync-course-actions');
const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
const home = read('index.html');
assert.match(home, /class="hero-actions"><a href="\/احجز-موعد"/);
assert.match(home, /class="hero-whatsapp" href="https:\/\/wa.me\/905300222468/);
const booking = read('احجز-موعد.html');
const bookingLinks = [...booking.matchAll(/<div class="appointment-card">[\s\S]*?<a href="([^"]+)"/g)];
assert.equal(bookingLinks.length, 2);
for (const [i, kind] of ['حضوري','أونلاين'].entries()) {
  const url = new URL(bookingLinks[i][1]);
  assert.equal(url.origin+url.pathname,'https://wa.me/905300222468');
  const text = url.searchParams.get('text');
  assert.ok(text.includes(kind) && text.includes('سعر'));
}
for (const file of [...Object.keys(checkout), 'رحلتك-إلى-عميلك-الأول.html', 'الدورات.html']) {
  const html = read(file === 'الدورات.html' ? file : 'course/'+file);
  assert.equal(html.includes('\x00'), false, file);
  assert.ok(courseActions(html, file) === html, 'Re-run course actions for '+file);
  assert.match(html, /<header[\s\S]*?<nav[^>]*id="nav"[\s\S]*?href="https:\/\/course.ruladiet.com\/login"[\s\S]*?<\/nav>[\s\S]*?<\/header>/);
  assert.equal(html.match(/class="access-help"/g)?.length, 1);
  assert.ok(html.includes('https://course.ruladiet.com/restore-password'));
  if (checkout[file]) {
    assert.equal(html.match(/class="course-action"/g)?.length, 1);
    const hero = html.match(/<div class="course-action"><a href="([^"]+)"[^>]*>([^<]+)/);
    assert.equal(hero[1],checkout[file],file);
    assert.ok(html.includes('<a href="'+checkout[file]+'" class="btn-accent"'));
    assert.ok(html.split('href="'+checkout[file]+'"').length >= 3);
    const price = Number(html.match(/"price"\s*:\s*"?([\d.]+)/)?.[1]);
    assert.ok(price ? hero[2].includes(String(price)) : hero[2].includes('مجاناً'), file);
  }
}
assert.ok(read('الإسترجاع.html').includes('id="waiting-list"'));
assert.ok(read('course/الأكل-العاطفي.html').includes('href="/الإسترجاع#waiting-list"'));
assert.ok(!read('الفريق.html').includes('"aggregateRating"'));
const blog = read('المدونة.html');
assert.match(blog, /id="article-search"[\s\S]*?class="sidebar-widget taxonomy-nav"[\s\S]*?class="blog-item"/);
assert.equal(blog.match(/class="blog-item"/g).length, require('./blog-catalog').length);
assert.ok(!blog.includes('class="blog-item" hidden'));
console.log('Booking, five course pages, course listing, waiting list, team and blog navigation passed.');
