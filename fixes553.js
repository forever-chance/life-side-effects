// 553: объявления жилья и карточки людей в «Масле» на телефоне (только экран; s не пишется, Math.random не тратится).
// 1) У рисунков домов (assets/houses) рваные прозрачные края: object-fit:cover вписывал картинку целиком,
//    и по бокам карточки оставались пустые поля. Картинка теперь лежит в рамке .ph553 (overflow:hidden),
//    видна только её непрозрачная часть — прямоугольник из houseCrop553 (tools/houses553_crop.py).
// 2) Серая подложка у карточки объявления — общее правило oil393.css «.options>button:hover{background:var(--off2)!important}»:
//    на iPhone после касания :hover «залипает» на кнопке. Снято правилом fixes553.css.
// Карточки людей («Открыть карточку», подложка var(--off)) — только fixes553.css.
(function(){
 function wrap553(img){
  if(!img||img.parentElement?.classList.contains('ph553'))return;
  const m=/([a-z]{2}_\d+)\.webp/.exec(img.getAttribute('src')||''),r=m&&typeof houseCrop553==='object'?houseCrop553[m[1]]:null;
  const sp=document.createElement('span');sp.className='ph553';
  if(r){sp.style.setProperty('--cx',r[0]);sp.style.setProperty('--cy',r[1]);sp.style.setProperty('--rw',r[2]);sp.style.setProperty('--k',r[3]);}
  else sp.classList.add('nocrop553');
  img.replaceWith(sp);sp.appendChild(img);
 }
 function tidy553(){try{for(const img of document.querySelectorAll('#modal button.offer27525>img.thumb27525'))wrap553(img);}catch(e){console.error(e);}}
 window.tidy553=tidy553;
 function hook553(){
  const d=document.getElementById('modal');if(!d)return;
  new MutationObserver(tidy553).observe(d,{childList:true,subtree:true});
  tidy553();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hook553);else hook553();
})();
