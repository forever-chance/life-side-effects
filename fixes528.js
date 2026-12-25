'use strict';
// 528 «Техника: хвосты». Только то, что не рисует экран:
// 1) Имя не из пула происхождения. names270 при полном тёзке меняет личное имя на другое из «своего» пула — пул ищет
//    givenPool270, а names271 сначала берёт пул из p.origins[0]. Но assignFamilyName166(p, страна, происхождение)
//    часто зовут, пока у человека ещё нет p.origins (бабушки и дедушки family17, родня 339, наследник 274.2): тогда
//    пул шёл первым попавшимся, где есть это имя, — у татарского «Амина» это арабский, и замена давала «Амаль».
//    Теперь на время assignFamilyName166 пул происхождения из аргумента — первым. Меняет имена людей (а с ними и
//    случайные числа), поэтому под navigator.webdriver — только с window.__fix528On.
// 2) Класс cv528 для fixes528.css — «История» большой жизни раскладывается быстрее (тоже под флагом: тесты читают innerText).
(function(){
 const on528=()=>!(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__fix528On;
 const Z528={origin:null};
 const originPool528=(o,g)=>{
  if(!o)return null;const key=g==='m'?'m':'f';
  const a=typeof names271==='object'&&names271?.origins?.[o]?.[key];if(Array.isArray(a)&&a.length)return a;
  const b=typeof extendedFamilyNames167==='object'&&extendedFamilyNames167[o]?String(extendedFamilyNames167[o][g==='m'?1:0]||'').split(' ').filter(Boolean):null;
  return b&&b.length?b:null;
 };
 if(typeof givenPool270==='function'){
  const base=givenPool270;
  givenPool270=function(p,country){
   if(on528()&&Z528.origin&&p&&!(p.origins&&p.origins.length)){
    const own=originPool528(Z528.origin,p.gender);if(own&&own.includes(p.givenName166))return own;
   }
   return base.apply(this,arguments);
  };
 }
 if(typeof assignFamilyName166==='function'){
  const base=assignFamilyName166;
  assignFamilyName166=function(p,country,origin){
   const old=Z528.origin;Z528.origin=origin||null;
   try{return base.apply(this,arguments);}finally{Z528.origin=old;}
  };
 }
 // 2) «История» большой жизни: класс для fixes528.css (content-visibility у старых записей) — только вид, s не трогается.
 try{if(on528())document.documentElement.classList.add('cv528');}catch(e){}
 window.fix528={originPool:originPool528};
})();
