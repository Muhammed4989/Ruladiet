(function(){
 'use strict';
 var toggle=document.getElementById('menuToggle'),nav=document.getElementById('nav');
 if(toggle&&nav)toggle.addEventListener('click',function(){var open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));});
 // Categories are ordinary links to static archives; navigation works without JavaScript.
 document.querySelectorAll('[data-archive-intro]').forEach(function(intro){
  var button=intro.querySelector('.archive-intro-toggle');
  if(!button)return;
  intro.classList.add('is-collapsed');
  button.hidden=false;
  button.setAttribute('aria-expanded','false');
  button.addEventListener('click',function(){
   var collapsed=intro.classList.toggle('is-collapsed');
   button.setAttribute('aria-expanded',String(!collapsed));
   button.textContent=collapsed?'قراءة المزيد':'عرض أقل';
   if(collapsed&&intro.getBoundingClientRect().top<80)intro.scrollIntoView({block:'start',behavior:'instant'});
  });
 });
 // Search the rendered index locally. Without JS all posts and taxonomy links remain accessible.
 var region=document.querySelector('.blog-search');
 if (!region) return;
 var input=region.querySelector('input'), reset=region.querySelector('button');
 var results=document.getElementById('article-results');
 var title=results.querySelector('.archive-list-title'), count=title.querySelector('span');
 var pager=results.querySelector('.article-paging'), status=region.querySelector('[role="status"]');
 var pageSize=12, current=0, original=count.textContent;
 function normalize(text){
  return text.normalize('NFKC').toLowerCase().replace(/[\u0640\u064b-\u065f\u0670]/g,'')
   .replace(/[إأآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').trim();
 }
 var cards=Array.from(results.querySelectorAll('.blog-item'),function(item){
  return {item:item, text:normalize(Array.from(item.querySelectorAll('.blog-item-cat,h2,p'),function(el){return el.textContent;}).join(' '))};
 });
 function render(moveFocus){
  var query=normalize(input.value), words=query.split(/\s+/);
  var matches=cards.filter(function(card){return words.every(function(word){return card.text.includes(word);});});
  var start=current*pageSize, end=Math.min(start+pageSize,matches.length);
  var shown=new Set(matches.slice(start,end));
  cards.forEach(function(card){card.item.hidden=!shown.has(card);});
  reset.hidden=!input.value;
  region.classList.toggle('has-query',Boolean(query));
  var pages=Math.ceil(matches.length/pageSize);
  pager.hidden=pages<2;
  pager.querySelector('[data-step="-1"]').disabled=current===0;
  pager.querySelector('[data-step="1"]').disabled=current+1>=pages;
  pager.querySelector('span').textContent='صفحة '+(current+1)+' من '+pages;
  title.firstChild.nodeValue=query?'نتائج البحث ':'أحدث المقالات ';
  count.textContent=query?String(matches.length):original;
  status.textContent=!matches.length?'لم نجد مقالات مطابقة. جرّبي كلمة أخرى أو امسحي البحث.':
   query?'عرض '+(start+1)+' إلى '+end+' من '+matches.length:'';
  if(moveFocus){
   title.focus({preventScroll:true});
   title.scrollIntoView({block:'start',behavior:'instant'});
  }
 }
 title.tabIndex=-1;
 input.addEventListener('input',function(){current=0;render(false);});
 input.addEventListener('keydown',function(event){
  if(event.key==='Enter' && !event.isComposing){event.preventDefault();render(true);}
 });
 reset.addEventListener('click',function(){input.value='';current=0;render(false);input.focus();});
 pager.querySelectorAll('button').forEach(function(button){
  button.addEventListener('click',function(){current+=Number(button.dataset.step);render(true);});
 });
 render(false);
 region.hidden=false;
})();
