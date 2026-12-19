'use strict';
// 275.26 «Секции ребёнка по-честному».
// 1) Даты вместо номеров месяцев: в таблицах «Подробнее» строка «Месяц 591» / «Игровой месяц 591» показывается датой
//    («Ноябрь 2069»); тексты окон с номером месяца поправлены в своих файлах (помечены «275.26»).
// 2) Неделя ребёнка (childWeek27526): сон, школа и дорога, уроки дома, еда и дела, секции с их часами и дорогой, отдых
//    не меньше нормы по возрасту и больше — когда ребёнок устал. Вместо «уже две секции» — помещается ли новая секция.
//    Не помещается — в окне просьбы выбор: вместо одной из секций, спросить ребёнка, с условием, отказать, отложить.
// 3) Усталость ребёнка идёт к уровню его недели (раньше каждая секция только прибавляла, и через пару лет у всех было
//    100/100); при перегрузке и сильной усталости оценки понемногу падают — условие «оценки не ниже …» не пустое.
// 4) Просьбы о лагере и питомце: причины с суммами и датами; питомец, на которого у вас нет часов, — через окно
//    «Неделя не сходится» (раньше кнопка была активной, а нажатие молча отказывало).
const kidBase27526={childRequestMenu55,childRequestWhy55,clubWhy61,enrollChildClub61,autonomousMonth,renderDetail20};

// ---------- даты ----------
function monthGen27526(tick){return typeof month273==='function'?month273(tick,monthOf273):String(dateLabel86(tick)).toLowerCase();}
function monthNom27526(tick){return typeof month273==='function'?month273(tick,{}):String(dateLabel86(tick)).toLowerCase();}
function monthRaw27526(v){const m=/^(?:Игровой месяц|Месяц) (-?\d+)$/.exec(String(v??''));return m&&typeof dateLabel86==='function'?dateLabel86(+m[1]):null;}
renderDetail20=function(sections){
 try{
  sections=(sections||[]).map(g=>g&&({...g,title:monthRaw27526(g.title)||g.title,
   rows:(g.rows||[]).map(r=>r&&({...r,label:monthRaw27526(r.label)||r.label,value:monthRaw27526(r.value)||r.value}))}));
 }catch(e){console.error(e);}
 return kidBase27526.renderDetail20(sections);
};

// ---------- неделя ребёнка ----------
// По возрасту: до 6 лет, 6–9, 10–13, 14–17. Часы в неделю.
const week27526={
 sleep:[84,70,67,63],school:[0,22,28,32],road:[0,5,5,5],homework:[0,4,7,10],life:24,rest:[21,18,14,14],
 catchUp:3,catchUpBelow:50,clubRoad:1,total:168,
 tiredFrom:40,tiredStep:4,          // отдыха нужно больше: +1 ч за каждые 4 пункта усталости выше 40
 pull:.25,                          // усталость за месяц проходит четверть пути к уровню недели
 gradesTired:80,                    // с такой усталостью (или при перегрузке) оценки −1 в месяц
 trialMax:75,gradesGap:5,gradesFloor:40,gradesCheck:3,trialCheck:2,
 recheck:3,condYear:12,               // уговор живёт год: после первой проверки — раз в квартал
 worn:80,wornReset:60                 // «Ребёнок вымотан» — одна запись, снова — только после отдыха ниже 60
};
function band27526(age){return age<6?0:age<10?1:age<14?2:3;}
function kidClubName27526(type){return clubsCatalog19[type]?.name||'секция';}
function kidClubHours27526(type){return clubsCatalog19[type]?.hours||0;}
function kidClubFee27526(type){return c().cost*(clubsCatalog19[type]?.fee||0);}
function kidActive27526(p){return (childState55(p).clubs||[]).filter(m=>m.status==='active'&&clubsCatalog19[m.type]);}
// Уровень усталости, к которому идёт неделя: доля часов секций от времени, свободного после школы, уроков и отдыха.
function kidTarget27526(clubs,avail){if(clubs<=0)return 0;if(avail<=0)return 100;const share=clubs/avail;return share>=1?100:90*Math.pow(share,1.5);}
// opt.add — тип новой секции, opt.drop — id секции, которую оставляют.
function childWeek27526(p,opt={}){
 const W=week27526,a=childState55(p),b=band27526(p.age),school=p.age>=6?(p.school||{type:'public',grades:65}):null;
 const sleep=W.sleep[b],lessons=school?W.school[b]:0,road=school&&school.type!=='boarding'?W.road[b]:0;
 const catchUp=school&&Number.isFinite(school.grades)&&school.grades<W.catchUpBelow?W.catchUp:0,homework=(school?W.homework[b]:0)+catchUp;
 const list=kidActive27526(p).filter(m=>m.id!==opt.drop).map(m=>({id:m.id,type:m.type,name:kidClubName27526(m.type),h:kidClubHours27526(m.type)}));
 if(opt.add&&clubsCatalog19[opt.add])list.push({id:null,type:opt.add,name:kidClubName27526(opt.add),h:kidClubHours27526(opt.add),added:true});
 const clubs=list.reduce((n,m)=>n+m.h+W.clubRoad,0);
 const fixed=sleep+lessons+road+homework+W.life,free=W.total-fixed-clubs,restBase=W.rest[b],avail=W.total-fixed-restBase;
 const target=kidTarget27526(clubs,avail),eq=list.length?Math.min(100,target+(2*list.length-1)*(1-W.pull)/W.pull):0; /* порядок месяца: секции +2 каждая (childClubMonth55) → отдых −1 (childMonth55) → четверть пути к уровню недели (kidMonth27526); равновесие на конец месяца F = T + (2n − 1)·(1 − pull)/pull, у двух секций T + 9 (сразу после занятий — на 2n выше) */
 const fat=Number.isFinite(a.fatigue)?a.fatigue:30,f=opt.now?fat:Math.max(fat,eq);
 const tired=Math.max(0,Math.round((f-W.tiredFrom)/W.tiredStep)),rest=restBase+tired;
 return {age:p.age,band:b,sleep,lessons,road,homework,catchUp,life:W.life,clubs,list,free,restBase,tired,rest,
  slack:free-rest,base:free-restBase,target:free-restBase<0?100:target,eq,fatigue:fat,f,school:!!school,boarding:school?.type==='boarding'};
}
// Помещается ли новая секция (с оставленной drop): после неё свободного не меньше отдыха — с усталостью, к которой придёт неделя.
function clubFit27526(p,type,drop=null){
 const now=childWeek27526(p,{drop}),after=childWeek27526(p,{add:type,drop}),need=kidClubHours27526(type)+week27526.clubRoad;
 const room=now.free-after.rest,more=Math.max(0,after.tired-now.tired),free=Math.max(0,now.slack);
 return {fits:after.slack>=0,need,room,more,free,now,after,
  short:'Не помещается в неделю ребёнка: нужно '+need+' ч'+(more?' и ещё '+more+' ч отдыха':'')+', свободно '+free+' ч'};
}
function weekLine27526(p,w){
 const parts=[];
 if(w.school)parts.push((w.boarding?'школа-интернат ':'школа и дорога ')+(w.lessons+w.road)+' ч',(w.catchUp?'уроки дома (с подтягиванием) ':'уроки дома ')+w.homework+' ч');
 parts.push('сон '+w.sleep+' ч','еда, сборы и дела дома '+w.life+' ч');
 const now=w.list.filter(m=>!m.added);
 parts.push(now.length?'секции с дорогой '+now.reduce((n,m)=>n+m.h+week27526.clubRoad,0)+' ч ('+now.map(m=>m.name+' '+m.h+' ч').join(', ')+')':'секций пока нет');
 return 'Неделя ребёнка: '+parts.join(', ')+'. На отдых, прогулки и друзей нужно не меньше '+w.rest+' ч'+(w.tired?' ('+(w.f>w.fatigue+.5?'с такой неделей усталость дойдёт до '+Math.round(w.f):'усталость '+Math.round(w.fatigue))+'/100 — на '+w.tired+' ч больше обычного)':'')+'; свободно сверх этого — '+Math.max(0,w.slack)+' ч.';
}
function clubCost27526(type){const fee=kidClubFee27526(type);return fee>0?money(fee)+' в месяц':'бесплатно';}
function clubHoursText27526(type){return kidClubHours27526(type)+' ч в неделю + дорога '+week27526.clubRoad+' ч';}
function parentRoad27526(p){return p.age<12?' · вам отвозить — '+week27526.clubRoad+' ч в неделю':'';}

// ---------- причины ----------
childRequestWhy55=function(q){
 let why=kidBase27526.childRequestWhy55(q);
 const p=q&&living(q.person);
 if(!p||!Array.isArray(why))return why;
 if(q.kind==='club'){
  const fee=kidClubFee27526(q.type),a=childState55(p);
  if(why[0]==='У ребёнка уже две секции'){
   // Прежняя проверка «две секции» стояла первой и прятала остальные — повторяем их.
   why=[];
   if(expenseAvailable231()<fee)why.push('Не хватает на месячный взнос');
   if(a.illness?.status==='active')why.push('Сначала нужно восстановиться после болезни');
  }
  why=why.map(w=>w==='Не хватает на месячный взнос'?w+': '+money(fee)+', свободно '+money(Math.max(0,expenseAvailable231())):w);
  if(!why.length&&childRequestActive55(q)&&kidForce27526!==q.id){const f=clubFit27526(p,q.type);if(!f.fits)why.push(f.short);}
  return why;
 }
 if(q.kind==='camp')return why.map(w=>{
  if(w==='Не хватает на смену и дорогу')return w+': нужно '+money(campQuote54(q.campKind,q.country))+', свободно '+money(Math.max(0,expenseAvailable231()));
  const camps=family54().camps.filter(t=>t.child===p.id);
  if(w==='Следующая смена через год'){const t=camps.filter(t=>t.status==='completed'&&Number.isFinite(t.ended)).sort((x,y)=>y.ended-x.ended)[0];return t?'Следующая смена — '+sinceMonth27526(t.ended+12):w;}
  if(w==='Смена уже запланирована'){const t=camps.find(t=>['documents','planned','away'].includes(t.status));return t&&Number.isFinite(t.departure)?w+': отъезд — '+monthNom27526(t.departure):w;}
  return w;
 });
 if(q.kind==='pet')return why.map(w=>w==='Не хватает средств на обустройство'&&petKinds[q.petKind]?w+': нужно '+money(c().cost*petKinds[q.petKind].adopt)+', свободно '+money(Math.max(0,expenseAvailable231())):w);
 return why;
};
function sinceMonth27526(tick){return typeof sinceMonth273==='function'?sinceMonth273(tick):'с '+monthGen27526(tick);}
let kidForce27526=null;

// Родитель сам записывает ребёнка (family61, clubs67): та же неделя вместо «Уже две секции».
clubWhy61=function(p,type){
 let why=kidBase27526.clubWhy61(p,type);
 if(why==='Уже две секции'){why='';if(expenseAvailable231()<kidClubFee27526(type))why='Не хватает на взнос';}
 if(why==='Не хватает на взнос')return why+': '+money(kidClubFee27526(type))+' в месяц';
 if(!why&&p){const f=clubFit27526(p,type);if(!f.fits)why=f.short;}
 return why;
};

// ---------- окно просьбы о секции ----------
function kidRequest27526(id){return childhood55().requests.find(q=>q.id===id);}
function clubRequestMenu27526(q){
 const p=living(q.person),id=q.id,type=q.type,why=childRequestWhy55(q),hoursWhy=why.length===1&&/^Не помещается в неделю ребёнка/.test(why[0]);
 const now=childWeek27526(p),fit=clubFit27526(p,type),name=kidClubName27526(type);
 const lines=['Хочет попробовать: «'+name+'» — '+clubHoursText27526(type)+', '+clubCost27526(type)+'.',
  'Ответить до конца '+monthGen27526(q.expires-1)+'.',weekLine27526(p,now)];
 const opts=[];
 const discuss={label:'Обсудить и отложить решение',fn:()=>respondChild55(id,'discuss')};
 if(why.length&&!hoursWhy){
  lines.push(why.join('; ')+'.');
  opts.push({label:'Разрешить и организовать',disabled:true,hint:why[0],fn:()=>respondChild55(id,'support')},discuss,
   {label:'Отказать',hint:'Подросток может не согласиться с запретом',fn:()=>respondChild55(id,'forbid')});
  return show(q.title,lines.join('\n'),opts);
 }
 if(fit.fits){
  lines.push('Помещается: после новой секции свободно останется '+fit.after.slack+' ч.');
  opts.push({label:'Разрешить и организовать',hint:clubHoursText27526(type)+' · '+clubCost27526(type)+' · свободно останется '+fit.after.slack+' ч'+parentRoad27526(p),fn:()=>kidRoadGate27526(p,()=>respondChild55(id,'support'),()=>childRequestMenu55(id))});
  /* 381: уговор и пробный месяц — и когда секция помещается (kidWide381 — fixes381.js, только с флагом) */
  if(typeof kidWide381==='function'&&kidWide381(p,q))for(const c of kidConds27526(p,q))opts.push({label:c.label,hint:c.hint,fn:()=>kidRoadGate27526(p,()=>acceptCond27526(id,c.kind),()=>childRequestMenu55(id))});
  opts.push(discuss,{label:'Отказать',hint:'Подросток может не согласиться с запретом',fn:()=>respondChild55(id,'forbid')});
  return show(q.title,lines.join('\n'),opts);
 }
 const swaps=kidSwaps27526(p,q);
 lines.push('Не помещается: нужно '+fit.need+' ч ('+kidClubHours27526(type)+' ч занятий и дорога '+week27526.clubRoad+' ч)'+
  (fit.more?' и ещё '+fit.more+' ч отдыха — с новой секцией ребёнок будет сильнее уставать':'')+', а свободно '+fit.free+' ч.'+(swaps.length?'':' Даже вместо одной из секций неделя не сойдётся.'));
 for(const x of swaps)opts.push({label:'Разрешить вместо «'+x.name+'»',
  hint:'освободит '+x.free+' ч ('+x.h+' ч + дорога '+week27526.clubRoad+' ч) · взнос: '+(x.fee>0?money(x.fee):'бесплатно')+' → '+clubCost27526(type)+' · ходит '+kidSince27526(x.m),
  fn:()=>replaceClub27526(id,x.m.id,false)});
 if(swaps.length)opts.push({label:'Спросить ребёнка, что бросить',hint:'Ребёнок сам выберет, от чего отказаться',fn:()=>askChild27526(id)});
 for(const c of kidConds27526(p,q))opts.push({label:c.label,hint:c.hint,fn:()=>kidRoadGate27526(p,()=>acceptCond27526(id,c.kind),()=>childRequestMenu55(id))});
 opts.push(discuss,{label:'Отказать',hint:'Объясните: неделя и так полная. Доверие немного снизится, подросток может не согласиться',fn:()=>refuseClub27526(id)});
 show(q.title,lines.join('\n'),opts);
}
function kidSince27526(m){const n=Math.max(0,s.clock.ticks-(m.joined??s.clock.ticks)),y=Math.floor(n/12),r=n%12;return n<1?'с этого месяца':(y?years(y):'')+(y&&r?' ':'')+(r?r+' мес.':'');}
// Секции, вместо которых новая помещается.
function kidSwaps27526(p,q){
 return kidActive27526(p).map(m=>({m,name:kidClubName27526(m.type),h:kidClubHours27526(m.type),free:kidClubHours27526(m.type)+week27526.clubRoad,fee:kidClubFee27526(m.type)}))
  .filter(x=>clubFit27526(p,q.type,x.m.id).fits);
}
// Условия: оценки (у школьника) и пробный месяц.
function kidConds27526(p,q){
 const out=[],W=week27526,after=clubFit27526(p,q.type).after,base=clubHoursText27526(q.type)+' · '+clubCost27526(q.type);
 if(p.age>=6&&p.school&&Number.isFinite(p.school.grades)){
  const g=Math.round(p.school.grades),min=kidGradesMin27526(p);
  out.push({kind:'grades',label:'Согласиться с условием · оценки не ниже '+min,
   hint:'Сейчас '+g+'/100. Проверка — '+monthNom27526(s.clock.ticks+W.gradesCheck)+', потом раз в три месяца весь год: оценки ниже '+min+' или ребёнок выматывается (усталость '+W.gradesTired+'/100 и выше) — секция на паузе · с ней усталость пойдёт к '+Math.round(after.eq)+'/100 · '+base});
 }
 out.push({kind:'trial',label:'Согласиться с условием · пробный месяц',
  hint:'Проверка — '+monthNom27526(s.clock.ticks+W.trialCheck)+', потом раз в три месяца весь год: неделя не сходится или усталость идёт к '+W.trialMax+'/100 и выше — секция на паузе · с ней усталость пойдёт к '+Math.round(after.eq)+'/100 · '+base});
 return out;
}
function kidGradesMin27526(p){return Math.max(week27526.gradesFloor,Math.round(p.school.grades)-week27526.gradesGap);}

// ---------- ответы ----------
function newClub27526(p,type){return childState55(p).clubs.find(m=>m.type===type&&m.status==='active');}
function replaceClub27526(id,clubId,byChild){
 const q=kidRequest27526(id),p=q&&living(q.person);
 if(!childRequestActive55(q)||!p)return false;
 const a=childState55(p),m=a.clubs.find(m=>m.id===clubId&&m.status==='active');
 if(!m)return false;
 if(!clubFit27526(p,q.type,m.id).fits){toast('Даже вместо этой секции не помещается');return false;}
 const prev={status:m.status,blocked:m.blocked},oldName=kidClubName27526(m.type),name=kidClubName27526(q.type);
 m.status='paused';m.blocked='Вместо неё — «'+name+'»';m.replaced27526=q.id;
 const ok=respondChild55(id,'support');
 if(!ok){Object.assign(m,prev);delete m.replaced27526;return false;}
 if(byChild){rel(p,{trust:1});childNote55(p,(p.gender==='f'?'Сама решила':'Сам решил')+' бросить «'+oldName+'» ради «'+name+'».');}
 else childNote55(p,'«'+oldName+'» — на паузе: вместо неё «'+name+'».');
 save();return true;
}
function acceptCond27526(id,kind){
 const q=kidRequest27526(id),p=q&&living(q.person);
 if(!childRequestActive55(q)||!p||!['grades','trial'].includes(kind))return false;
 if(kind==='grades'&&!(p.age>=6&&p.school))return false;
 const W=week27526,min=kind==='grades'?kidGradesMin27526(p):null;
 kidForce27526=q.id;let ok=false;
 try{ok=respondChild55(id,'support');}finally{kidForce27526=null;}
 if(!ok)return false;
 const m=newClub27526(p,q.type);
 if(m){
  const base={kind,since:s.clock.ticks,until:s.clock.ticks+W.condYear,passes:0};
  m.cond27526=kind==='grades'?{...base,min,max:W.gradesTired,check:s.clock.ticks+W.gradesCheck,from:Math.round(p.school.grades)}
   :{...base,max:W.trialMax,check:s.clock.ticks+W.trialCheck,from:Math.round(childState55(p).fatigue)};
  childNote55(p,'Договорились о «'+kidClubName27526(q.type)+'»: '+(kind==='grades'?'если оценки не опустятся ниже '+min+'.':'пробный месяц — если не вымотается.'));
 }
 save();return true;
}
function refuseClub27526(id){
 const q=kidRequest27526(id),p=q&&living(q.person);
 const ok=respondChild55(id,'forbid');
 if(ok&&p){const h=childState55(p).history,last=h[h.length-1];if(last&&last.tick===s.clock.ticks&&last.text==='На просьбу ответили отказом.')last.text='На просьбу о «'+kidClubName27526(q.type)+'» ответили отказом: неделя и так полная.';}
 return ok;
}

// ---------- «Спросить ребёнка, что бросить» ----------
function kidRank27526(p,type){const a=childState55(p),hob=clubsCatalog19[type]?.hobby,list=(a.interests||[]).map(t=>clubsCatalog19[t]?.hobby);const i=hob?list.indexOf(hob):-1;return i<0?9:i;}
function kidScore27526(p,m){
 const rank=kidRank27526(p,m.type),hob=clubsCatalog19[m.type]?.hobby,skill=(p.childSkills55||{})[hob]||0,months=s.clock.ticks-(m.joined??s.clock.ticks);
 let score=(rank<9?(4-rank)*10:0)+Math.min(10,skill/10);
 if(m.parentChosen61&&rank>1)score-=10;
 if(months>=24&&rank>=2)score-=5;
 return {score,rank,skill,months};
}
function kidChoice27526(p,q){
 const swaps=kidSwaps27526(p,q);
 if(!swaps.length)return null;
 const scored=swaps.map(x=>({...x,...kidScore27526(p,x.m)})).sort((a,b)=>a.score-b.score||b.months-a.months);
 const drop=scored[0],rank=kidRank27526(p,q.type),want=(rank<9?(4-rank)*10:0);
 return {drop:want>=drop.score?drop:null,scored};
}
function kidVoice27526(p,q,ch){
 const name=kidClubName27526(q.type);
 if(!ch.drop){const keep=ch.scored.slice(0,2).map(x=>'«'+x.name+'»');
  return 'Ничего бросать не хочу: мне нравится ходить '+(keep.length>1?'и в '+keep[0]+', и в '+keep[1]:'в '+keep[0])+'. Пусть «'+name+'» подождёт.';}
 const d=ch.drop,old='«'+d.name+'»';
 if(d.m.parentChosen61&&d.rank>1)return 'Брошу '+old+'. Меня туда записали, а мне там скучно. А на «'+name+'» правда хочу.';
 if(d.months>=24&&d.rank>=2)return 'Брошу '+old+' — хожу уже '+years(Math.floor(d.months/12))+', надоело. А на «'+name+'» правда хочу.';
 if(d.skill<15&&d.months>=6)return 'Брошу '+old+' — у меня там всё равно ничего не получается. Лучше «'+name+'».';
 return 'Пусть будет без '+old+'. «'+name+'» мне сейчас интереснее.';
}
function askChild27526(id){
 const q=kidRequest27526(id),p=q&&living(q.person);
 if(!childRequestActive55(q)||!p)return childRequestMenu55(id);
 const ch=kidChoice27526(p,q);
 if(!ch)return childRequestMenu55(id);
 const said=p.name+' '+(p.gender==='f'?'подумала':'подумал')+' и ответил'+(p.gender==='f'?'а':'')+': «'+kidVoice27526(p,q,ch)+'»';
 q.asked27526={tick:s.clock.ticks,drop:ch.drop?.m.id||null};
 const back={label:'Вернуться к просьбе',fn:()=>childRequestMenu55(id)};
 if(ch.drop)return show(q.title,said+'\n'+'Освободится '+ch.drop.free+' ч в неделю; взнос: '+(ch.drop.fee>0?money(ch.drop.fee):'бесплатно')+' → '+clubCost27526(q.type)+'.',[
  {label:'Разрешить вместо «'+ch.drop.name+'»',hint:'Как решил'+(p.gender==='f'?'а':'')+' '+p.name+' · '+clubHoursText27526(q.type)+' · '+clubCost27526(q.type),fn:()=>replaceClub27526(id,ch.drop.m.id,true)},back]);
 show(q.title,said,[{label:'Обсудить и отложить решение',fn:()=>respondChild55(id,'discuss')},back]);
}

// ---------- окно просьбы: секция, питомец ----------
childRequestMenu55=function(id){
 const q=kidRequest27526(id);
 if(q?.kind==='club'&&childRequestActive55(q)&&living(q.person)&&clubsCatalog19[q.type])return clubRequestMenu27526(q);
 if(q?.kind==='pet'&&childRequestActive55(q)&&petKinds[q.petKind]){
  const old=show,k=q.petKind,h=petKinds[k].hours||0;
  show=function(title,text,opts,...rest){
   if(title===q.title&&Array.isArray(opts))opts=opts.map(o=>o.label!=='Разрешить и организовать'?o:{...o,
    hint:o.hint||('Уход — '+h+' ч в неделю (ваши часы) · обустройство '+money(c().cost*petKinds[k].adopt)),
    fn:()=>petYes27526(id)});
   return old.call(this,title,text,opts,...rest);
  };
  try{return kidBase27526.childRequestMenu55(id);}finally{show=old;}
 }
 return kidBase27526.childRequestMenu55(id);
};
// Питомец по просьбе ребёнка: нет ваших часов на уход — окно «Неделя не сходится», а не молчаливый отказ.
function petYes27526(id){
 const q=kidRequest27526(id);if(!q)return false;
 const k=q.petKind,h=petKinds[k]?.hours||0,run=()=>typeof forceRun276==='function'?forceRun276(()=>respondChild55(id,'support')):respondChild55(id,'support');
 if(typeof gate276==='function'&&h>0&&!gate276({label:'Питомец · '+(petKinds[k]?.label||k),hours:h,area:'family',go:()=>respondChild55(id,'support'),back:()=>childRequestMenu55(id)}))return false;
 return run();
}

// Секция ребёнка до 12 лет — ваш час в неделю: отвозить (childTransport55 в неделе 276). Не помещается — окно
// «Неделя не сходится», как у питомца.
function kidRoadGate27526(p,go,back){
 if(p&&p.age<12&&typeof gate276==='function'&&!gate276({label:'Секция ребёнка · отвозить',hours:week27526.clubRoad,area:'family',go,back}))return false;
 return go();
}
enrollChildClub61=function(id,type,...rest){
 const p=living(id),go=()=>kidBase27526.enrollChildClub61(id,type,...rest);
 if(p&&p.age<12&&!clubWhy61(p,type))return kidRoadGate27526(p,()=>{const ok=go();return ok;},()=>{if(typeof childOverview55==='function')childOverview55(id);});
 return go();
};

// ---------- месяц: усталость, оценки, условия ----------
function kidMonth27526(){
 const z=childhood55();if(z.last27526===s.clock.ticks||s.dead)return;z.last27526=s.clock.ticks;
 const W=week27526;
 for(const p of ownChildren55()){
  const a=p.child55;if(!a||!childLocal55(p))continue;
  if(!Number.isFinite(a.fatigue))a.fatigue=30;
  const ill=a.illness?.status==='active',away=typeof campAway54==='function'&&campAway54(p.id);
  if(!ill&&!away){
   const w=childWeek27526(p,{now:true});
   a.fatigue=Math.max(0,Math.min(100,a.fatigue+(w.target-a.fatigue)*W.pull));
   if(p.school&&Number.isFinite(p.school.grades)&&(w.base<0||a.fatigue>=W.gradesTired))p.school.grades=clamp(p.school.grades-1);
  }
  // «Ребёнок вымотан» — одна запись, когда усталость впервые дошла до 80; снова — только после отдыха ниже 60.
  // Только переход через 80 за этот месяц: в старом сохранении, где усталость уже 100, в первый месяц записи нет.
  const prevF=a.fat27526;a.fat27526=a.fatigue;
  /* 275.30: метка — только если запись попала в «Историю» (режиссёр мог не пустить её в полный год); не попала —
     a.wornMiss27530, запись пробуем в следующем месяце, пока усталость не ниже 80 */
  if(Number.isFinite(prevF)&&(prevF<W.worn||a.wornMiss27530)&&a.fatigue>=W.worn&&!a.worn27526){const head27530=s.log[0];
   log('Ребёнок вымотан · '+p.name,p.name+(p.gender==='f'?' вымотана':' вымотан')+': '+(p.school?'школа, уроки и секции':'занятия')+' почти не оставляют времени на отдых'+(p.school?', оценки поползли вниз':'')+'. Секцию можно поставить на паузу в занятиях ребёнка.','Дети');
   if(s.log[0]!==head27530){a.worn27526=s.clock.ticks;delete a.wornMiss27530;}else a.wornMiss27530=true;}
  else if(a.worn27526&&a.fatigue<W.wornReset)a.worn27526=null;
  else if(a.wornMiss27530&&a.fatigue<W.worn)delete a.wornMiss27530;
  for(const m of a.clubs||[]){
   const k=m.cond27526;if(!k||k.done||s.clock.ticks<k.check)continue;
   if(m.status!=='active'){k.done='inactive';continue;}
   kidCheck27526(p,a,m,k);
  }
 }
}
// Проверка уговора — по неделе: перегрузка (школа, уроки и секции не оставляют нормы отдыха) или усталость, к которой
// идёт неделя, не ниже порога — уговор не выполнен; у «оценок» ещё и сами оценки. Выполнен — следующая проверка через
// квартал, пока не пройдёт год.
function kidCheck27526(p,a,m,k){
 const W=week27526,w=childWeek27526(p,{now:true}),eq=Math.round(w.eq),name=kidClubName27526(m.type),over=w.base<0;
 const g=k.kind==='grades'&&p.school&&Number.isFinite(p.school.grades)?Math.round(p.school.grades):null;
 const lowGrades=k.kind==='grades'&&g!=null&&g<k.min,max=k.max??(k.kind==='grades'?W.gradesTired:W.trialMax),worn=over||eq>=max;
 k.at=s.clock.ticks;k.value=k.kind==='grades'?g:eq;k.eq=eq;
 if(lowGrades||worn){
  k.done='failed';m.status='paused';
  const why=lowGrades?'оценки '+g+'/100 — ниже '+k.min:over?'с ней неделя не сходится: на отдых не остаётся нормы':'с ней ребёнок выматывается — усталость идёт к '+eq+'/100';
  m.blocked=lowGrades?'Уговор: оценки ниже '+k.min:'Уговор: слишком тяжело';
  if(lowGrades)rel(p,{strain:1});
  childNote55(p,'«'+name+'» на паузе, как договаривались: '+why+'.');
  log('Секция на паузе · '+p.name,'«'+name+'» на паузе, как договаривались: '+why+'. Возобновить можно в занятиях ребёнка.','Дети');
  return;
 }
 k.passes=(k.passes||0)+1;
 const until=k.until??(k.since??s.clock.ticks)+W.condYear,next=s.clock.ticks+W.recheck;
 const ok=(k.kind==='grades'?'оценки '+g+'/100 — не ниже '+k.min+', ':'')+'неделя сходится, усталость идёт к '+eq+'/100';
 if(next>until){k.done='kept';rel(p,{trust:2});childNote55(p,'Уговор о «'+name+'» выдержан целый год: '+ok+'.');return;}
 k.check=next;
 if(k.passes===1){rel(p,{trust:1});childNote55(p,'Первая проверка уговора о «'+name+'»: '+ok+'.');
  log('Уговор о секции · '+p.name,(k.kind==='trial'?'Пробный месяц прошёл: ':'Как договаривались: ')+ok+'. «'+name+'» остаётся; следующая проверка — '+monthNom27526(next)+'.','Дети');}
}
autonomousMonth=function(...args){const out=kidBase27526.autonomousMonth.apply(this,args);try{if(s&&!s.dead)kidMonth27526();}catch(e){console.error(e);}return out;};
