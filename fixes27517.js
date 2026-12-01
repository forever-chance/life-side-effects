'use strict';
// 275.17 «Кого позвать»: в окнах, где выбирают гостей (премьера, выставка, концерт; премьера клуба), был один длинный
// список «Пригласить · Имя» для всех знакомых — без того, кто это. Теперь сразу видны семья и партнёр, до трёх лучших
// друзей и знакомые по этой работе (не больше десяти), у каждого подсказка «кто это»; остальные — за кнопкой «Другие…» с
// поиском по имени. Подписи кнопок («Пригласить · Имя», «✓ Имя», «Имя · приглашён»), цена билета и лимит «до пяти» прежние.
// Общий помощник — guestPicker27517; окна подключаются к нему обёртками publicEventMenu61 и premiereGuests86.
// Только показ: состояние игры, случайные числа и сохранение не трогаются (кроме самого выбора гостей, как и раньше).
const guestBase27517={partyMenu53:typeof partyMenu53==='function'?partyMenu53:null,publicEventMenu61:typeof publicEventMenu61==='function'?publicEventMenu61:null,premiereGuests86:typeof premiereGuests86==='function'?premiereGuests86:null};
const guestTop27517=10,guestFamilyMax27517=6,guestFriendsMax27517=3,guestProjectMax27517=3,guestFound27517=20,guestFirst27517=8;
let guestState27517=null;

function lc27517(t){t=String(t||'');return t?t[0].toLowerCase()+t.slice(1):t;}
function norm27517(t){return String(t||'').toLocaleLowerCase('ru').replace(/ё/g,'е');}
function close27517(p){const b=p.bond||0;return b>=75?'очень близки':b>=55?'близки':'';}
const stageWord27517={'Первое знакомство':'недавно знакомы','Регулярное общение':'видитесь иногда','Приятельство':'приятели','Давнее знакомство':'давно не виделись','Дружба':'дружба','Близкая дружба':'близкая дружба'};
const famRank27517={'Партнер':100,'Ребенок':90,'Мать':85,'Отец':85,'Брат':80,'Сестра':80,'Внук':75,'Внучка':75,'Бабушка':70,'Дедушка':70};
function isFriend27517(p){
 if(p.role==='Друг')return true;
 if(!['Знакомый','Знакомство'].includes(p.role)||typeof socialStage17!=='function')return false;
 try{return ['Дружба','Близкая дружба'].includes(socialStage17(p));}catch(e){return false;}
}
function kin27517(p){try{return lc27517((typeof kinLabel2757==='function'?kinLabel2757(p):'')||p.role||'');}catch(e){return lc27517(p.role||'');}}
function ctx27517(p){
 const links=Object.entries(p.contexts48||{});
 if(!links.length)return '';
 const [key,role]=links[links.length-1];
 let title='';try{title=circles48().scopes[key]?.title||'';}catch(e){}
 const word=role==='mentor'?'наставник':role==='colleague'?'коллега':'учились вместе';
 return title?word+': '+title:word;
}
// Кто это и почему его звать: подпись родства по древу (kinLabel2757), «друг · близки», место знакомства, связь с работой.
function guestInfo27517(p,reason){
 const fam=typeof relative2757==='function'?relative2757(p):['Партнер','Мать','Отец','Брат','Сестра','Ребенок'].includes(p.role);
 const friend=!fam&&isFriend27517(p),close=close27517(p),project=!!reason;
 let group=fam?'family':project?'project':friend?'friend':'other',score=0,parts=[];
 if(fam){score=(famRank27517[p.role]??(p.role==='Партнёр близкого'?30:45))+(p.bond||0)/100;parts=[kin27517(p),close];}
 else if(friend){score=(p.bond||0);parts=[/* 275.36: по полу */p.role==='Друг'?(p.gender==='f'?'подруга':'друг'):(p.gender==='f'?'знакомая':'знакомый'),close||(p.role==='Друг'?'':'дружба')];}
 else if(project)score=(p.bond||0);
 else{
  score=(p.bond||0)/2;
  const c=ctx27517(p),occ=/^(Представитель|Коллега|Опытный|Преподаватель|Учится)/.test(p.occupation||'')?lc27517(p.occupation).replace(/ · /g,': '):'';
  let stage='';try{stage=typeof socialStage17==='function'?(stageWord27517[socialStage17(p)]||''):'';}catch(e){}
  const base=['Знакомый','Знакомство'].includes(p.role)?'':kin27517(p);
  parts=[c||occ||base||(p.gender==='f'?'знакомая':'знакомый')/* 275.36 */,stage];
 }
 if(project)score+=20;
 // Части одной строки — через запятую; «по проекту …» уходит на вторую строку (подсказки с « · » читаемость 20 разбивает на строки).
 const main=parts.filter(Boolean).join(', ');
 return {group,score,who:[main,reason||''].filter(Boolean).join(' · ')};
}
// spec: pool — кого можно звать; isOn(p), toggle(p) (без перерисовки), label(p), disabled(p), reopen(), reasons {id: «по проекту…»},
// othersTitle, othersText(). Возвращает {opts, shown, rest}: кнопки гостей для первого окна (в конце — «Другие…», если есть остальные).
function guestPicker27517(spec){
 const pool=(spec.pool||[]).filter(Boolean),reasons=spec.reasons||{},info=new Map(pool.map(p=>[p.id,guestInfo27517(p,reasons[p.id])]));
 const by=(g,f=()=>true)=>pool.filter(p=>info.get(p.id).group===g&&f(p)).sort((a,b)=>info.get(b.id).score-info.get(a.id).score||String(a.name).localeCompare(String(b.name),'ru'));
 const project=by('project').slice(0,guestProjectMax27517),friends=by('friend').slice(0,guestFriendsMax27517);
 const family=by('family').slice(0,Math.max(0,Math.min(guestFamilyMax27517,guestTop27517-project.length-friends.length)));
 const top=[...family,...friends,...project];
 const chosen=pool.filter(p=>spec.isOn(p)&&!top.includes(p));
 const shown=[...top,...chosen],rest=pool.filter(p=>!top.includes(p)).sort((a,b)=>{const x=info.get(a.id),y=info.get(b.id);return (x.group==='other')-(y.group==='other')||y.score-x.score||String(a.name).localeCompare(String(b.name),'ru');});
 const row=p=>({label:spec.label(p),hint:guestHint27517(spec,p,info),disabled:!!spec.disabled?.(p),fn:()=>{spec.toggle(p);spec.reopen();}});
 const opts=shown.map(row);
 if(rest.length)opts.push({label:'Другие…',hint:'Ещё '+rest.length+' · найти по имени',fn:()=>guestOthers27517(spec,rest,info)});
 return {opts,shown,rest,info};
}
function guestHint27517(spec,p,info){const w=info.get(p.id).who,x=spec.extra?spec.extra(p):'';return [w,x].filter(Boolean).join(' · ');}
function guestOthers27517(spec,rest,info){
 guestState27517={spec,rest,info,q:''};
 show(spec.othersTitle||'Другие знакомые',spec.othersText?spec.othersText():'Найдите человека по имени.',[{label:'Назад',fn:()=>spec.reopen()}]);
 const box=$('#modal .options');if(!box)return;
 box.insertAdjacentHTML('beforebegin','<div class="action-search24 guest-search27517" style="grid-template-columns:1fr"><label>Поиск по имени<input id="guest-q27517" type="search" autocomplete="off" placeholder="Например: Нина" oninput="guestFind27517(this.value)"></label></div><div id="guest-res27517" class="action-results24" style="grid-template-columns:1fr">'+guestResults27517('')+'</div>');
}
function guestResults27517(query){
 const st=guestState27517;if(!st)return '';
 const terms=norm27517(query).split(/\s+/).filter(Boolean);
 const all=st.rest.map((p,i)=>({p,i})).filter(({p})=>terms.every(t=>norm27517(p.name+' '+st.info.get(p.id).who).includes(t)));
 const list=terms.length?all.slice(0,guestFound27517):all.slice(0,guestFirst27517);
 const html=list.map(({p,i})=>'<button type="button" class="action-result24" '+(st.spec.disabled?.(p)?'disabled ':'')+'onclick="guestTap27517('+i+')"><strong>'+esc(st.spec.label(p))+'</strong><small>'+esc(st.info.get(p.id).who)+'</small></button>').join('');
 if(!list.length)return '<p class="sub">Никого с таким именем среди знакомых из вашего города нет.</p>';
 const more=all.length-list.length;
 return html+(more>0?'<p class="sub">Показаны первые '+list.length+' из '+all.length+'. Введите имя, чтобы найти остальных.</p>':'');
}
function guestFind27517(value){const el=$('#guest-res27517');if(!el||!guestState27517)return;guestState27517.q=String(value||'');el.innerHTML=guestResults27517(guestState27517.q);}
function guestTap27517(i){
 const st=guestState27517,p=st?.rest[i];if(!p||st.spec.disabled?.(p))return;
 st.spec.toggle(p);
 const el=$('#guest-res27517');if(el)el.innerHTML=guestResults27517(st.q);
}

// Гости премьеры, выставки, концерта (publicity61.js): те же кнопки «Запланировать посещение» / «Отказаться», гости — через помощник.
function publicReasons27517(q){
 const out={};
 try{
  const task=typeof creativeTasks47==='function'?creativeTasks47().find(t=>t.id===q.sourceTask):null,work=typeof sourceWork61==='function'?sourceWork61(q):null;
  const key=task?.offer47?.clientId50||work?.clientId50;
  const client=key&&typeof clients50==='function'?clients50().clients[key]:null;
  if(client){
   const people=s.people.filter(p=>p.alive&&(p.id===client.contact||p.client50===client.id));
   for(const p of people)out[p.id]='по проекту «'+client.name+'»';
  }
 }catch(e){console.error(e);}
 return out;
}
function togglePublicGuest27517(q,p){
 q.guests??=[];
 if(q.guests.includes(p.id))q.guests=q.guests.filter(i=>i!==p.id);
 else if(q.guests.length<5)q.guests.push(p.id);
 else if(typeof toast==='function')toast('Можно выбрать до пяти близких.');
 save();
}
function publicSpec27517(q,id){
 return {
  pool:publicGuests61(),reasons:publicReasons27517(q),
  isOn:p=>(q.guests||[]).includes(p.id),toggle:p=>togglePublicGuest27517(q,p),
  label:p=>((q.guests||[]).includes(p.id)?'✓ ':'Пригласить · ')+p.name,
  reopen:()=>publicEventMenu61(id),
  othersTitle:'Другие знакомые',
  othersText:()=>q.title+'. Билет каждого гостя: '+money(c().cost*.0004)+'. Выбраны: '+(((q.guests||[]).map(living).filter(Boolean).map(p=>p.name).join(', '))||'никто')+'. Можно выбрать до пяти.'
 };
}
if(guestBase27517.publicEventMenu61)publicEventMenu61=function(id,...rest){
 let q=null;
 try{q=life61().notices.find(n=>n.id===id)||null;}catch(e){}
 if(!q||['recognition','interview'].includes(q.type)||typeof liveNotice61!=='function'||!liveNotice61(q)||typeof publicGuests61!=='function')return guestBase27517.publicEventMenu61.call(this,id,...rest);
 const real=show;
 show=function(title,text,opts=[],...more){
  show=real;
  let list=opts;
  try{
   const isGuest=o=>/^(✓ |Пригласить · )/.test(String(o?.label||'')),at=opts.findIndex(isGuest);
   if(at>=0&&opts.filter(isGuest).length===publicGuests61().length)list=[...opts.slice(0,at),...guestPicker27517(publicSpec27517(q,id)).opts,...opts.filter((o,i)=>i>=at&&!isGuest(o))];
  }catch(e){console.error(e);list=opts;}
  return real.call(this,title,text,list,...more);
 };
 try{return guestBase27517.publicEventMenu61.call(this,id,...rest);}finally{show=real;}
};

// Премьера клуба (social86.js): гости — те, с кем вы близки от 40; в начале — клуб, семья и друзья.
function clubSpec27517(m,p){
 const reasons={};
 try{for(const slot of m.roster||[]){const x=slot.personId?s.people.find(y=>y.id===slot.personId):null;if(x?.alive)reasons[x.id]='из клуба «'+clubsCatalog19[m.type].name+'»';}}catch(e){console.error(e);}
 const on=x=>p.invited.includes(x.id);
 return {
  pool:s.people.filter(x=>x.alive&&x.age>=6&&x.country===s.country&&x.bond>=40),reasons,
  isOn:on,disabled:on,toggle:x=>{if(!on(x)){p.invited.push(x.id);save();}},
  label:x=>x.name+(on(x)?' · приглашён':''),
  reopen:()=>premiereGuests86(m.id),
  othersTitle:'Другие знакомые',othersText:()=>theatre53(m).title+'. Приглашены: '+p.invited.length+'.'
 };
}
if(guestBase27517.premiereGuests86)premiereGuests86=function(id){
 const m=clubState19().memberships.find(x=>x.id===id);
 if(!m||m.status!=='active'||typeof guestPicker27517!=='function')return guestBase27517.premiereGuests86(id);
 const p=clubProject86(m);
 return show('Пригласить на премьеру',theatre53(m).title,guestPicker27517(clubSpec27517(m,p)).opts);
};

// Выбор попутчиков (family-travel53.js, «Кто едет»): «Готово · участников N» — сразу под вступлением, дальше — «Добавить партнёра
// и своих детей», «Поехать самостоятельно», семья, лучшие друзья и те, с кем уже ездили; остальные — «Другие…» с поиском.
// Подписи кнопок, проверка поездки (визы, деньги, возраст, готовность) и состав d.party53 прежние.
function partyReasons27517(){
 const out={};
 try{
  const count={};
  for(const t of travel52().trips)if(t.status==='completed')for(const id of (typeof partyIds53==='function'?partyIds53(t):t.party53||[]))count[id]=(count[id]||0)+1;
  for(const [id,n] of Object.entries(count))out[id]=n>1?'ездили вместе, '+n+' раза':'ездили вместе';
 }catch(e){console.error(e);}
 return out;
}
function partySpec27517(d){
 const spec={party:[...(d.party53||[])]};
 const reasons=partyReasons27517();
 Object.assign(spec,{
  pool:s.people.filter(partyCandidate53),reasons,
  isOn:p=>spec.party.includes(p.id),
  toggle:p=>{spec.party=spec.party.includes(p.id)?spec.party.filter(id=>id!==p.id):[...spec.party,p.id];},
  label:p=>(spec.party.includes(p.id)?'✓ ':'')+p.name,
  extra:p=>years(p.age)+(p.country!==s.country&&countries[p.country]?', '+countries[p.country].name:''),
  reopen:()=>partyMenu53({...d,party53:spec.party}),
  othersTitle:'Другие знакомые',
  othersText:()=>'Участников поездки: '+(spec.party.length+1)+'. Для несовершеннолетнего нужен родитель в составе поездки.'
 });
 return spec;
}
if(guestBase27517.partyMenu53)partyMenu53=function(d,...rest){
 const real=show;
 show=function(title,text,opts=[],...more){
  show=real;
  let list=opts;
  try{
   if(title==='Кто едет'&&opts.length>=3&&/^Готово · участников /.test(String(opts[opts.length-1]?.label||''))&&opts.length-3===s.people.filter(partyCandidate53).length){
    const done=opts[opts.length-1],head=opts.slice(0,2);
    list=[done,...head,...guestPicker27517(partySpec27517(d)).opts];
   }
  }catch(e){console.error(e);list=opts;}
  return real.call(this,title,text,list,...more);
 };
 try{return guestBase27517.partyMenu53.call(this,d,...rest);}finally{show=real;}
};
