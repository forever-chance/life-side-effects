'use strict';
// 567 «Сверка №35» — точечные правки по сверке стыков сборок 541, 557–565 (отчёт — CHANGES-567.txt).
//  • Срок 560/564: 561 убрала на срочной службе помощь родителей, подарок транспорта, кражи и зимнюю мысль про
//    море, а в заключении они приходили — теперь и там нет (бросок прежний: выпавшее происшествие просто не случается);
//    в заключении из происшествий 56 остаётся только «Подвернули ногу». Ещё в заключении не приходили, а теперь не
//    приходят: мелкие нарушения и «случай» 91 (безбилетный проезд, шум, найденная вещь), животное на улице 79 (и с ним
//    новый питомец «дома»), сцены питомцев 81, записи города 507 о районе дома и работе в городе, прайд и сообщество 54.
//  • Длинная жизнь: партнёр, с которым вы живёте, в старости задумывал переезд в другой город каждые 2–3 года (план
//    'home' autonomy55 — каждый третий план с 67 лет), герой 382 оставался, и пара разъезжалась и съезжалась по кругу.
//    Теперь такой план — с долей по возрасту партнёра (cfg567.partnerMove), бросок выбора плана прежний.
//  • «Гражданство семьи» 27571 висело в «Ожидают ответа» с 18 лет до старости — теперь до 20 лет (дальше оформить
//    можно в «Документы и переезд»); «Оформление гражданства отложено» в детстве — не каждый год, а раз в 5 лет.
//  • Учёба и занятия II 558: исследование, общественный проект и научный кружок на службе 417 и в заключении не
//    начать — причина у серой кнопки (как огород 565).
// Под navigator.webdriver — только с window.__fix567On. Отрисовка не пишет в s, Math.random не тратится,
// верхних let/var нет.
const B567={};
for(const k of ['livingOffer68','livingWhy27560','offerVehicleGift56','pickIncident112','justiceNewTheft91','thoughtCands437',
 'still2771','show','resWhy558','projWhy558','clubOk558','clubMenu558','startAdultPlan55','decisionItems24','log','justiceOffense91','justiceMonth91','petFamilyMonth79','petHomeEpisodes81','keys507','offerPride54','communityAvailable54'])B567[k]=typeof window[k]==='function'?window[k]:null;
function on567(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__fix567On;}catch(e){return false;}}
function live567(){return on567()&&typeof s!=='undefined'&&!!s&&!s.dead&&!!s.clock;}
function jail567(){try{return live567()&&typeof onJail560==='function'&&!!onJail560(s.clock.ticks);}catch(e){return false;}}
function duty567(){try{return live567()&&typeof dutyAt417==='function'&&typeof why417==='function'?dutyAt417():null;}catch(e){return null;}}
window.jail567=jail567;

// ---- Срок: хвосты 561 и в заключении ----
if(B567.livingOffer68)livingOffer68=function(...a){return jail567()?null:B567.livingOffer68.apply(this,a);};
if(B567.livingWhy27560)livingWhy27560=function(...a){return jail567()?T567.jail:B567.livingWhy27560.apply(this,a);};
if(B567.offerVehicleGift56)offerVehicleGift56=function(...a){return jail567()?null:B567.offerVehicleGift56.apply(this,a);};
if(B567.pickIncident112)pickIncident112=function(...a){
 const k=B567.pickIncident112.apply(this,a);
 return jail567()&&cfg567.jailInc.includes(k)?null:k;
};
if(B567.justiceNewTheft91)justiceNewTheft91=function(...a){return jail567()?null:B567.justiceNewTheft91.apply(this,a);};
if(B567.thoughtCands437)thoughtCands437=function(...a){return jail567()?[]:B567.thoughtCands437.apply(this,a);};
if(B567.still2771)still2771=function(cur,...a){
 if(cur?.src==='cult437'&&jail567())return false;
 return B567.still2771.call(this,cur,...a);
};
if(B567.show&&typeof cfg561==='object')show=function(title,text,opts,...a){
 try{
  if(Array.isArray(opts)&&jail567()){
   const rules=cfg561.gray.filter(r=>r.title.test(String(title||'')));
   if(rules.length)opts=opts.map(o=>o&&rules.some(r=>r.label.test(String(o.label||'')))?{...o,disabled:true,why:T567.jail,hint:T567.jail}:o);
  }
 }catch(e){console.error(e);}
 return B567.show.call(this,title,text,opts,...a);
};

// ---- 558: исследование, проект, кружок — не на службе и не в заключении ----
function away567(jailText){
 try{const D=duty567();if(D)return why417(D);if(jail567())return jailText;}catch(e){console.error(e);}
 return '';
}
if(B567.resWhy558)resWhy558=function(...a){const w=B567.resWhy558.apply(this,a);if(!live567())return w;return away567(T567.resJail)||w;};
if(B567.projWhy558)projWhy558=function(...a){const w=B567.projWhy558.apply(this,a);if(!live567())return w;return away567(T567.projJail)||w;};
// Кружок: в окне нет причины на кнопке — пока вы на службе или в заключении, записаться нельзя (текст окна — причина).
if(B567.clubMenu558&&B567.clubOk558)clubMenu558=function(...a){
 if(!live567()||(s?.study558?.cl))return B567.clubMenu558.apply(this,a);
 const why=away567(T567.clubJail);
 if(!why)return B567.clubMenu558.apply(this,a);
 const keep=clubOk558,keepS=show;
 clubOk558=()=>false;
 show=function(title,text,opts,...r){show=keepS;return keepS.call(this,title,String(text||'').replace(/\n\n[^\n]*$/,'')+'\n\n'+why,opts,...r);};
 try{return B567.clubMenu558.apply(this,a);}finally{clubOk558=keep;if(show!==keepS)show=keepS;}
};

// ---- Партнёр, с которым вы живёте, реже задумывает переезд ----
function share567(age){for(const [a,v] of cfg567.partnerMove)if(age<a)return v;return cfg567.partnerMove.at(-1)[1];}
if(B567.startAdultPlan55)startAdultPlan55=function(p,...a){
 if(!live567()||!p)return B567.startAdultPlan55.call(this,p,...a);
 let P=null;try{P=typeof currentPartner==='function'?currentPartner():null;}catch(e){}
 let home=false;try{home=!!P&&P.id===p.id&&(typeof livesWith75==='function'?livesWith75(p):!!p.cohabit);}catch(e){}
 if(!home||typeof h2752!=='function'||h2752('567|pm|'+p.id+'|'+s.clock.ticks)<share567(+p.age||0))return B567.startAdultPlan55.call(this,p,...a);
 const had=Object.hasOwn(p,'npcMove'),was=p.npcMove;
 p.npcMove=true;
 try{return B567.startAdultPlan55.call(this,p,...a);}
 finally{if(had)p.npcMove=was;else delete p.npcMove;}
};
// ---- «Гражданство семьи» — не до старости; «Оформление гражданства отложено» — не каждый год ----
if(B567.decisionItems24)decisionItems24=function(...a){
 const L=B567.decisionItems24.apply(this,a);
 try{if(Array.isArray(L)&&live567()&&(+s.age||0)>=cfg567.citizenAge)return L.filter(it=>it?.ref?.kind!=='citizen27571');}catch(e){}
 return L;
};
if(B567.log)log=function(title,...a){
 try{
  if(title==='Оформление гражданства отложено'&&live567()){
   const y=+s.year||0;
   if((s.log||[]).some(e=>e&&e.title===title&&(+e.year||0)>y-cfg567.citizenGap))return;
  }
 }catch(e){}
 return B567.log.call(this,title,...a);
};

// ---- Срок: улица, двор и город — не про заключение ----
if(B567.justiceOffense91)justiceOffense91=function(...a){return jail567()?null:B567.justiceOffense91.apply(this,a);};
// Месяц 91: в заключении мелкие нарушения и «случай» не бросаются (отметки возвращаются как были).
if(B567.justiceMonth91)justiceMonth91=function(...a){
 if(!jail567())return B567.justiceMonth91.apply(this,a);
 let st=null;try{st=justiceState91();}catch(e){}
 const lm=st?.lastMinor,lc=st?.lastChance,T=s.clock.ticks;
 if(st){st.lastMinor=T;st.lastChance=T;}
 try{return B567.justiceMonth91.apply(this,a);}
 finally{if(st){st.lastMinor=lm;st.lastChance=lc;}}
};
if(B567.petFamilyMonth79&&typeof streetAnimals79!=='undefined')petFamilyMonth79=function(...a){
 const cc=s?.country;
 if(!jail567()||!cc||!Object.hasOwn(streetAnimals79,cc))return B567.petFamilyMonth79.apply(this,a);
 const rate=streetAnimals79[cc];streetAnimals79[cc]=0;
 try{return B567.petFamilyMonth79.apply(this,a);}finally{streetAnimals79[cc]=rate;}
};
if(B567.petHomeEpisodes81)petHomeEpisodes81=function(...a){return jail567()?undefined:B567.petHomeEpisodes81.apply(this,a);};
if(B567.keys507)keys507=function(...a){return jail567()?{}:B567.keys507.apply(this,a);};
if(B567.offerPride54)offerPride54=function(...a){return jail567()?null:B567.offerPride54.apply(this,a);};
if(B567.communityAvailable54)communityAvailable54=function(...a){return jail567()?false:B567.communityAvailable54.apply(this,a);};
