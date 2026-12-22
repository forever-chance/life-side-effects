'use strict';
/* 395.13: «Новые портреты VI». Перерисовки владелицы — как 392 и 395.8–395.12: файлы всех 7 стадий легли в папку старого id,
   у людей с этим портретом id не меняется, просто новая картинка. Листы: 07_08 → 5-04, 13_06 → eg-100-01, 07_09 → 4-03,
   Portrait_07_09 → mixed-236-1-2, Portrait_11_09 → 4-10, Portrait_14_04 → id-227-1-3, Portrait_14_05 → in-163-03,
   Portrait_16_03 → 3-03, Portrait_16_04 → id-163-05, Portrait_17_07 → tr-233-1-1 (Portrait_16_05 → th-235-1-5 — не добавлен, решение владелицы),
   «Шесть возрастов одного лица» + отдельная «16–39» → no-163-04. Детские стадии нарисованы по возрасту — строки подмены
   возраста 275.38/275.40/275.49 и срезанной макушки сняты. Каталог — по новому рисунку (глазами по листам): 5-04 — рыжие кудри,
   eg-100-01 — светлая кожа и каштановые волосы, 4-03 — светлые волосы, 4-10 — нарисована женщиной (было «m»: у людей, которым
   портрет уже назначен, он не меняется, новым мужчинам не достаётся), 3-03 — тёмные волосы.
   Новый портрет серии 300 au-300-1-29 (fixes39513-data.js) — как прочие 300: своему человеку как нарисован, донором подмены
   не берётся. Адрес картинки — ?v=39513. Подключается сразу после fixes39512.js. */
const portraitRedrawn39513=['portrait-5-04','portrait-eg-100-01','portrait-4-03','portrait-mixed-236-1-2','portrait-4-10','portrait-id-227-1-3','portrait-in-163-03','portrait-3-03','portrait-id-163-05','portrait-tr-233-1-1','portrait-no-163-04'];
const portraitMeta39513={'portrait-5-04':{naturalHair:'red'},'portrait-eg-100-01':{tone:'light',naturalHair:'brown'},'portrait-4-03':{naturalHair:'blond'},'portrait-4-10':{presentation:'f',naturalHair:'dark'},'portrait-3-03':{naturalHair:'dark'}};
/* Цвет волос для подбора 275.40 (hairLook27540 важнее naturalHair) — по новому рисунку. */
const portraitHair39513={'portrait-5-04':'R','portrait-eg-100-01':'D','portrait-4-03':'L','portrait-4-10':'D','portrait-3-03':'D'};
for(const a of portraitCatalog33){
 if(!portraitRedrawn39513.includes(a.id))continue;
 a.imageVersion='39513';
 Object.assign(a,portraitMeta39513[a.id]||{});
}
if(typeof hairLook27540!=='undefined')Object.assign(hairLook27540,portraitHair39513);
for(const id of portraitRedrawn39513){
 const k=id.replace('portrait-','');
 if(typeof portraitAges27549!=='undefined')delete portraitAges27549[id];
 if(typeof portraitTeens27540!=='undefined')delete portraitTeens27540[id];
 if(typeof portraitKids27538!=='undefined'){
  delete portraitKids27538[id];
  if(typeof portraitOlderArt27520!=='undefined'&&portraitOlderArt27520.test(id))portraitKids27538[id]=['toddler','child'];
 }
 if(typeof portraitTopCut27549!=='undefined')for(let i=portraitTopCut27549.length-1;i>=0;i--)if(portraitTopCut27549[i].startsWith(k+'/'))portraitTopCut27549.splice(i,1);
}
/* Новый портрет серии 300 — в доноры подмены 'o' не берётся (как 275.50). */
for(const id of ['portrait-au-300-1-29']){
 if(typeof portraitDonorSkip27538!=='undefined'&&!portraitDonorSkip27538.includes(id))portraitDonorSkip27538.push(id);
 if(typeof portraitTeenSkip27540!=='undefined'&&!portraitTeenSkip27540.includes(id))portraitTeenSkip27540.push(id);
}
