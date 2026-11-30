'use strict';
// Сборка 275.13: тексты, экран и стыки по сверке №1. Только обёртки и стили; хранимые значения и подписи кнопок не меняются.
//  1. Записи о перегрузке 276 и счёт месяцев s.time276.strain — в причину смерти (fixes2758.js: deathDrags2758, правка там же).
//  2. Умершему в карточке не пишется «Где живёт».
//  3. «Партнёр приготовил…» в «Истории» — с именем партнёра (событие E0057 — текст каталога без имени).
//  4. На телефоне кнопки «Открыть» своё дело не уходят за край окна (класс stick27513 ставит enterprise152.js).
//  5. Всплывающие подсказки проходят через display269 (ё в «Партнёр», «Монтажёр»).
// Остальное — точечные правки в старых файлах с пометкой «275.13» (склонение «лет», «позиций», «ты» → «вы»,
// служебные слова про игру в текстах, ё, названия профессий, окна «Неделя не сходится» и «Нагрузка» — time276.js, lookbehind — display269.js,
// notices270.js, stories271.js, films269.js, unis2791.js).

// 2. Умерший: «Где живёт» в «О человеке» не показываем.
if(typeof personSections42==='function'){
 const sections27513=personSections42;
 personSections42=function(p,...rest){
  const out=sections27513.call(this,p,...rest);
  if(p&&p.alive===false&&Array.isArray(out))for(const g of out)if(Array.isArray(g.rows))g.rows=g.rows.filter(r=>r.label!=='Где живёт');
  return out;
 };
}

// 3. «Партнёр приготовил небольшой сюрприз» — это текст каталога E0057 для любой пары: называем партнёра.
if(typeof log==='function'){
 const log27513=log;
 log=function(title,text,...rest){
  if(typeof text==='string'&&text.startsWith('Партнёр приготовил')){
   try{
    const p=typeof currentPartner==='function'?currentPartner():null;
    if(p?.name)text=p.name+(p.gender==='f'?' приготовила':' приготовил')+text.slice('Партнёр приготовил'.length);
   }catch(e){}
  }
  return log27513.call(this,title,text,...rest);
 };
}

// 5. Подсказки (toast): ё в «Партнёр», «Учёба» и других хранимых словах — как на экране.
if(typeof toast==='function'&&typeof yoText269==='function'){
 const toast27513=toast;
 toast=function(message,...rest){return toast27513.call(this,typeof message==='string'?yoText269(message):message,...rest);};
}

// 4. Стили.
(function style27513(){
 if(typeof document==='undefined'||document.getElementById('fixes27513-style'))return;
 const st=document.createElement('style');
 st.id='fixes27513-style';
 st.textContent='@media(max-width:600px){#modal .options.stick27513{position:sticky;bottom:-32px;z-index:6;background:var(--surface);padding:10px 0 12px;margin-bottom:-12px}}';
 document.head.appendChild(st);
})();
