'use strict';
// 275.41 «Реплики черт по возрасту» (данные — fixes27541-data.js; тест verify27541_quotes.js, BASE=1 — без файлов).
// Подключается после prefs2772.js, перед bootstrap61.js: оборачивает characterHTML43 (characters43.js, поверх неё
// traits2772.js) и personSections42 поверх всех прежних обёрток. Реплика под чертами (карточка человека и ребёнка,
// «Мой герой», строка «Реплика» в «Вся карточка») показывается по возрасту: до 6 лет её нет, 6–12 — детская, 13–15 —
// подростковая, с 16 — прежняя взрослая (p.character43.quote.text).
// Только отображение: p.character43 (ids, quote, rotations, history, nextAge) не читается на запись и не меняется,
// в сохранение ничего не пишется — старые сохранения работают как были, а выросший ребёнок снова видит взрослую
// реплику, которая у него всё это время хранилась. Выбор — по зерну characterSeed43, трейту сохранённой реплики и
// счётчику её смен (rotations): без случайных чисел игры, одна и та же реплика, пока возраст в своей группе.

const base27541={characterHTML43,personSections42};

// 'none' — до 6 лет, 'kid' — 6–12, 'teen' — 13–15, 'adult' — 16 и старше (и возраст неизвестен).
function ageBand27541(p){
 const a=p&&typeof p.age==='number'&&Number.isFinite(p.age)?p.age:null;
 if(a===null||a>=16)return 'adult';
 if(a<6)return 'none';
 return a<13?'kid':'teen';
}
// Слова с родом в тексте — разметка {мужская форма|женская форма} («Я {сам|сама}»): выбор по p.gender (у героя — его
// gender), у человека без пола — мужская форма, как до 275.41. Взрослые реплики разметки не имеют и не проходят здесь.
function gender27541(text,p){return String(text).replace(/\{([^|{}]*)\|([^|{}]*)\}/g,(_,m,f)=>p&&p.gender==='f'?f:m);}
// Детская или подростковая реплика человека; '' — нет подходящей (у черт каталога она есть всегда).
function childQuote27541(p,band){
 const x=p?.character43;
 if(!x||!Array.isArray(x.ids)||!x.ids.length)return '';
 const has=id=>childQuotes27541[id]&&childQuotes27541[id][band]&&childQuotes27541[id][band].length;
 const st=x.quote&&x.quote.traitId;
 const trait=x.ids.includes(st)&&has(st)?st:x.ids.find(has);
 if(!trait)return '';
 const list=childQuotes27541[trait][band];
 const h=characterHash43(characterSeed43(p)+'cq27541'+band+trait+(x.rotations||0));
 return gender27541(list[h%list.length],p);
}
// Что показывать вместо хранимой реплики: null — не трогать (взрослая), '' — убрать, текст — подменить.
function displayQuote27541(p){
 const band=ageBand27541(p);
 if(band==='adult')return null;
 if(band==='none')return '';
 return childQuote27541(p,band)||null;
}

characterHTML43=function(p,...a){
 const html=base27541.characterHTML43(p,...a);
 try{
  const q=displayQuote27541(p);
  if(q===null)return html;
  return html.replace(/<blockquote>[\s\S]*?<\/blockquote>/,()=>q?'<blockquote>'+esc(q)+'</blockquote>':'');
 }catch(e){console.error(e);return html;}
};
personSections42=function(p,...a){
 const sections=base27541.personSections42(p,...a);
 try{
  const q=displayQuote27541(p);
  if(q===null)return sections;
  return sections.filter(sec=>q||sec.title!=='Характерная реплика')
   .map(sec=>sec.title==='Характерная реплика'?{...sec,rows:(sec.rows||[]).map(row=>row.label==='Реплика'?fact20('Реплика',q):row)}:sec);
 }catch(e){console.error(e);return sections;}
};
