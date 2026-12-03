'use strict';
// 275.48: пробел ставит паузу и продолжает ход времени; «остановить» на ×4 срабатывает сразу.
// Было (просьба владелицы): на скорости ×4 кнопка паузы иногда не реагирует. Причина — месяц на ×4 каждые 1,25 с
// перерисовывает экран, а клик кнопки = нажатие + отпускание: если перерисовка пришлась между ними, старая кнопка
// уже убрана из страницы, и браузер клика не даёт.
// 1. Пробел (document, keydown) = та же toggleClock(), что и кнопка у часов, с preventDefault (страница не прокручивается,
//    сфокусированная кнопка не «нажимается» второй раз — keyup пробела тоже гасим).
//    Не срабатывает: в полях ввода, при открытом окне, в обучении, на экране старта и после смерти, при зажатой клавише,
//    с Ctrl/Alt/Meta, во время «До следующего важного».
// 2. Кнопка паузы у часов (мышь, перо) срабатывает на pointerdown, не дожидаясь отпускания; следующий за ним клик гасится.
//    Касание не трогаем: при касании клик синтезируется по месту нажатия и перерисовкой не теряется.
// 3. Подсказка кнопки: «Пауза · пробел» / «Продолжить · пробел» (только title), строка в «Помощи».
// Случайные числа игры не тратятся, сохранения не меняются.
const spaceBase27548={clockView,show};
const space27548={swallow:0,keyup:false};
function modalOpen27548(){
 const m=document.getElementById('modal');
 return !!(m&&(m.open||m.hasAttribute('open')));
}
function spaceFree27548(e){
 if(!s||s.dead)return false;
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return false;
 const t=e.target;
 if(t&&t.nodeType===1){
  const tag=(t.tagName||'').toUpperCase();
  if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||t.isContentEditable)return false;
  if(t.closest&&t.closest('[contenteditable=""],[contenteditable="true"]'))return false;
 }
 if(modalOpen27548())return false;
 if(document.getElementById('tutorial180'))return false;
 if(typeof tutorialActive180==='function'&&tutorialActive180())return false;
 if(typeof skip277!=='undefined'&&skip277)return false;
 return typeof toggleClock==='function';
}
function isSpace27548(e){return e.code==='Space'||e.key===' '||e.key==='Spacebar';}
document.addEventListener('keydown',e=>{
 space27548.swallow=0;
 if(!isSpace27548(e)||!spaceFree27548(e))return;
 e.preventDefault();
 space27548.keyup=true;
 toggleClock();
},true);
// Пробел на сфокусированной кнопке нажимает её при отпускании — гасим, если нажатие забрали мы.
document.addEventListener('keyup',e=>{
 if(!isSpace27548(e)||!space27548.keyup)return;
 space27548.keyup=false;
 e.preventDefault();
},true);
function pauseButton27548(target){
 const b=target&&target.closest?target.closest('.clock-bar .clock-controls button.primary'):null;
 return b&&!b.disabled&&/toggleClock/.test(b.getAttribute('onclick')||'')?b:null;
}
document.addEventListener('pointerdown',e=>{
 space27548.swallow=0;
 if(e.pointerType==='touch'||e.button!==0||e.isPrimary===false)return;
 if(!s||s.dead||modalOpen27548()||!pauseButton27548(e.target))return;
 space27548.swallow=Date.now()+1000;
 toggleClock();
},true);
document.addEventListener('click',e=>{
 if(!space27548.swallow)return;
 const live=Date.now()<=space27548.swallow;
 space27548.swallow=0;
 if(!live)return;
 const t=e.target;
 // Старая кнопка могла уйти из страницы: клик тогда придёт на предка — тоже наш.
 if(t&&t.closest&&(t.closest('.clock-bar')||(t.querySelector&&t.querySelector('.clock-bar')))){
  e.stopImmediatePropagation();e.preventDefault();
 }
},true);
clockView=function(...args){
 const html=spaceBase27548.clockView.apply(this,args);
 if(!s||typeof html!=='string')return html;
 const tip=s.clock?.running&&!s.pending?.length?'Пауза · пробел':'Продолжить · пробел';
 return html.replace(/<button([^>]*onclick="toggleClock\(\)"[^>]*)>/,(m,a)=>/\stitle="/.test(a)?m.replace(/(\stitle="[^"]*)"/,'$1 · пробел"'):'<button'+a+' title="'+tip+'">');
};
// «Помощь»: строка про пробел — в подзаголовке окна (кнопки не трогаем).
show=function(title,text,opts,...rest){
 if(s&&title==='Помощь'&&typeof text==='string'&&text.indexOf('Пробел')<0&&!(window.matchMedia&&matchMedia('(pointer:coarse)').matches) /* 275.53: на сенсорном экране пробела нет */)text=(text?text+' ':'')+'Пробел — пауза и продолжение.';
 return spaceBase27548.show.call(this,title,text,opts,...rest);
};
