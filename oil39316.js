/* 393.16 «Масло»: оставшиеся окна как в прототипе. Только вид: в s ничего не пишется, Math.random не тратится, подписи кнопок,
   onclick, порядок вариантов и choose(i) прежние — текст только раскладывается по span (textContent тот же).
   Объявления жилья (.offer27525): название, цена отдельно — баннер, крупная цена, лента «Посмотреть» (её рисует CSS).
   Вакансии (.vac2732): название, строка, крупная зарплата справа, «Шанс оффера» — штампом с цветом по числу.
   Мысль: окно «Мысль» с цитатой — атрибут data-th316 у #modal (крупная курсивная цитата, CSS).
   Цели (goals296): у строк с «N из M» — процент (data-p316, его рисует CSS).
   Подзаголовок «Момент выбора» без честного раздела 393.11 — смысл по заголовку окна (data-k316). */
(function(){
  var R=document.documentElement;
  if (!R.classList.contains('oil393')) return;
  function sp(cls,txt){ var e=document.createElement('span'); e.className=cls; e.textContent=txt; return e; }
  function num(t){ return parseFloat(String(t).replace(/[\s\u00a0\u202f]/g,'').replace(',','.')); }

  /* жильё: «Комната · 14 м² · 640 €/мес.» → название и цена */
  function offers(root){
    root.querySelectorAll('button.offer27525:not([data-o316])').forEach(function(b){
      b.setAttribute('data-o316','1');
      var tn=null; for(var i=0;i<b.childNodes.length;i++){ var c=b.childNodes[i]; if(c.nodeType===3&&c.nodeValue.trim()){ tn=c; break; } }
      if(!tn) return;
      var v=tn.nodeValue, k=v.lastIndexOf(' · ');
      if(k<0||!/\d/.test(v.slice(k))) return;
      var f=document.createDocumentFragment();
      f.appendChild(sp('t316',v.slice(0,k))); f.appendChild(sp('sep316',' · ')); f.appendChild(sp('p316',v.slice(k+3)));
      b.replaceChild(f,tn);
    });
  }
  /* вакансии в «Траектории»: заголовок «Название · зарплата · формат» */
  function vacancies(root){
    root.querySelectorAll('article.vac2732:not([data-v316])').forEach(function(a){
      a.setAttribute('data-v316','1');
      var h=a.querySelector('h3.vacancy-head270');
      if(h&&h.querySelector('.pay270')){
        Array.prototype.slice.call(h.childNodes).forEach(function(c,i){
          if(c.nodeType!==3||!c.nodeValue) return;
          var v=c.nodeValue, f=document.createDocumentFragment(), m=v.match(/^([\s\S]*?)(\s·\s)?$/);
          if(m[1]) f.appendChild(sp(i===0?'t316':'x316',m[1]));
          if(m[2]) f.appendChild(sp('sep316',m[2]));
          h.replaceChild(f,c);
        });
        h.classList.add('h316');
      }
      var ch=a.querySelector('.chance2732');
      if(ch){ var p=(ch.textContent.match(/(\d+(?:[.,]\d+)?)\s?%/)||[])[1]; if(p!=null){ p=num(p); ch.setAttribute('data-l316',p>=40?'hi':p>=20?'mid':'lo'); } }
    });
  }
  /* «Момент выбора» без смысла — по заголовку окна */
  var KICK=[[/^Ваши персонажи|^Персонаж/,'Персонажи'],[/^Мысль$/,'Мысль'],[/^Аренда|^Покупка|^Жильё|^Снять|^Купить|^Объявлени/,'Жильё'],
    [/Поездк|Отпуск|Путешеств/,'Поездка'],[/Ваканси|Оффер|Собеседован|Работ|Уволить/,'Работа'],[/Учёб|Учеб|Поступлен|Курс|Язык/,'Учёба'],
    [/Финанс|Кредит|Долг|Вклад|Деньги|Счёт|Счет|Налог/,'Деньги'],[/Болезн|Здоров|Врач|Лечени/,'Здоровье'],[/Питом|Кличк|Животн/,'Питомцы'],
    [/Своё дело|Свое дело|Дело /,'Своё дело'],[/Помощь|Настройк|Справк/,'Помощь'],[/Цел[ьи]/,'Цели'],[/Свадьб|Помолвк|Партн/,'Пара'],
    [/Ребён|Ребен|Дет[иь]|Сын|Доч/,'Дети'],[/Документ|Виза|Гражданств|Переезд/,'Документы']];
  function kick(m){
    var e=m.querySelector('.eyebrow'); if(!e) return;
    var lab='';
    if(e.textContent.trim()==='Момент выбора'&&!e.hasAttribute('data-k311')){
      var t=m.querySelector('h2'), x=t?t.textContent.trim():'';
      for(var i=0;i<KICK.length;i++) if(KICK[i][0].test(x)){ lab=KICK[i][1]; break; }
    }
    if(lab){ if(e.getAttribute('data-k316')!==lab) e.setAttribute('data-k316',lab); }
    else if(e.hasAttribute('data-k316')) e.removeAttribute('data-k316');
  }
  function thought(m){
    var t=m.querySelector('h2'), p=t&&t.nextElementSibling;
    var on=!!(t&&t.textContent.trim()==='Мысль'&&p&&p.tagName==='P'&&/^«/.test(p.textContent.trim()));
    if(on&&!m.hasAttribute('data-th316')) m.setAttribute('data-th316','1');
    if(!on&&m.hasAttribute('data-th316')) m.removeAttribute('data-th316');
  }
  function goals(m){
    if(!m.querySelector('details.more273[data-kind="goals296"]')) return;
    m.querySelectorAll('dl.top273 .row273').forEach(function(r){
      var t=(r.querySelector('dd')||{}).textContent||'', x=t.match(/(\d[\d\s\u00a0\u202f]*(?:[.,]\d+)?)[^\d]{0,24}?из\s+(\d[\d\s\u00a0\u202f]*(?:[.,]\d+)?)/);
      var v=''; if(x){ var a=num(x[1]), b=num(x[2]); if(b>0) v=Math.max(0,Math.min(100,Math.round(a*100/b)))+'%'; }
      if(r.getAttribute('data-p316')!==v){ if(v) r.setAttribute('data-p316',v); else r.removeAttribute('data-p316'); }
    });
  }
  function tidy(){
    var m=document.getElementById('modal');
    if(m&&m.open&&!m.querySelector('.pic2731')){ kick(m); thought(m); goals(m); offers(m); }
    vacancies(document);
  }
  var q=false;
  function later(){ if(q) return; q=true; Promise.resolve().then(function(){ q=false; try{ tidy(); }catch(e){} }); }
  function hook(){
    var m=document.getElementById('modal');
    if(m) new MutationObserver(later).observe(m,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
    new MutationObserver(function(list){ for(var i=0;i<list.length;i++) if(list[i].addedNodes.length){ later(); return; } }).observe(document.body,{childList:true,subtree:true});
    later();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',hook); else hook();
})();
