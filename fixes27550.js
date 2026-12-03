'use strict';
/* 275.50: «Новые портреты». Сами портреты — fixes27550-data.js (portrait-za-300-1-1, portrait-eg-300-1-2, portrait-nl-300-1-3, portrait-no-300-1-4, с 275.51 portrait-fr-300-1-5, portrait-tr-300-1-6, с 275.55 portrait-es-300-1-7, с 275.56 portrait-it-300-1-8, с 275.57 portrait-rs-300-1-9), тут — их строки
   в таблицах подбора 275.38/275.40 (подключается после fixes27540.js). Назначение портрета новым людям (assignPortrait33) прежнее: у человека,
   у которого портрет уже есть, он не меняется.
   Доноры подмены 'o' (детская и «10–15» стадии портретов серий 162–164): новые портреты в доноры не берутся — иначе у уже существующих людей
   серий 162–164 список доноров вырос бы и картинка детства сменилась. Заодно у eg-300-1-2 «10–15» нарисована на вид 16–17 лет, а «6–9» на 10–11.
   Своему человеку все стадии показываются как нарисованы (подростку до 16 никогда не отдаётся «16–39»). */
(function(){
 const ids=['portrait-za-300-1-1','portrait-eg-300-1-2','portrait-nl-300-1-3','portrait-no-300-1-4','portrait-fr-300-1-5','portrait-tr-300-1-6','portrait-es-300-1-7','portrait-it-300-1-8','portrait-rs-300-1-9']; /* 275.51: пятый и шестой; 275.55: седьмой; 275.56: восьмой; 275.57: девятый */
 for(const id of ids){
  if(typeof portraitDonorSkip27538!=='undefined'&&!portraitDonorSkip27538.includes(id))portraitDonorSkip27538.push(id);
  if(typeof portraitTeenSkip27540!=='undefined'&&!portraitTeenSkip27540.includes(id))portraitTeenSkip27540.push(id);
 }
 if(typeof portraitRegion27540!=='undefined'){
  for(const [o,r] of [['нидерландское','north'],['фризское','north'],['французское','north'],['зулусское','af'],['коса','af'],['английское','north']])if(!portraitRegion27540[o])portraitRegion27540[o]=r;
 }
})();
/* 275.58: portrait-es-300-1-7, portrait-it-300-1-8, portrait-rs-300-1-9 — перерисовки portrait-1-01, 1-08, 1-03 (владелица, 03.12): их картинки лежат в папках старых портретов, записи остаются только для людей, которым их уже назначили (тот же рисунок), новым людям и в галерее создания жизни их нет. */
for(const id of ['portrait-es-300-1-7','portrait-it-300-1-8','portrait-rs-300-1-9'])portraitAliases114.add(id);
