// 275.80 «Брак: законы страны, второй брак, своя свадьба» (пункт 14 бэклога 05.12).
// 1. Пара одного пола — по закону страны и года (marriageLaw27580, шаги [год, значение], как parentLaw27519): брак,
//    гражданский союз (тот же married, запись «Гражданский союз», отметка P.union27580), городской сертификат
//    партнёрства (Япония: P.cert27580, без прав супругов) или ничего — «Сделать предложение» серая с причиной,
//    партнёр брак не предлагает (initiativeWhy68). Уже заключённые браки не трогаются.
// 2. Второй брак без тупика: умерший супруг больше не держит «вы уже в браке» (точечно «275.80» — relationships.js,
//    social68.js, romance316.js, names256.js, names271.js: проверка «в браке» — только живой супруг).
// 3. «Подождать · год» на предложение партнёра пожениться или завести ребёнка (initiativeMenu68): разговор вернётся
//    через год сам (s.initiatives68.wait27580, offerInitiative68 в ходе месяца), до этого партнёр об этом не заговорит.
// 4. Своя свадьба: после брака (союза) — пункт «Ожидают ответа» «Ваша свадьба · Имя» (год), окно-карточка 273:
//    формат (роспись вдвоём / ужин с близкими / праздник), гости через guestPicker27517, цена — wedQuote27580
//    (она же списывается spend231 при оплате), свадьба — в следующем месяце: запись «Ваша свадьба», настроение,
//    партнёр и гости ближе, родитель в вашей стране, которого не позвали, обижен. Состояние — s.wed27580.
// Отрисовка не пишет (черновик выбора — в памяти страницы), случайные числа игры не тратятся (rel — под calm282).
const B27580={
 marriageDialog:typeof marriageDialog==='function'?marriageDialog:null,
 initiativeWhy68:typeof initiativeWhy68==='function'?initiativeWhy68:null,
 initiativeMenu68:typeof initiativeMenu68==='function'?initiativeMenu68:null,
 log:typeof log==='function'?log:null,
 autonomousMonth:typeof autonomousMonth==='function'?autonomousMonth:null,
 decisionItems24:typeof decisionItems24==='function'?decisionItems24:null,
 decisionRecord24:typeof decisionRecord24==='function'?decisionRecord24:null,
 decisionActive24:typeof decisionActive24==='function'?decisionActive24:null,
 openDecision24:typeof openDecision24==='function'?openDecision24:null,
 dismissKind59:typeof dismissKind59==='function'?dismissKind59:null,
 topic270:typeof topic270==='function'?topic270:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null
};
let draft27580=null;
function t27580(){return s?.clock?.ticks??0;}
function fill27580(str,P,v={}){
 return String(str??'').replace(/\{([A-Z])\}/g,(m,k)=>k==='N'?(P?.name||''):(v[k]??''))
  .replace(/<([^|<>]*)\|([^|<>]*)>/g,(m,a,b)=>P?.gender==='f'?b:a);
}
function calm27580(fn){return typeof calm282==='function'?calm282(fn):fn();}

// ---------- 1. Закон ----------
function law27580(cc=s?.country,year=s?.year){
 let v='none';
 for(const [y,x] of marriageLaw27580[cc]?.s||[])if(year>=y)v=x;
 return v;
}
function same27580(P){return !!(P&&s&&P.gender&&s.gender&&P.gender===s.gender);}
function pairLaw27580(P){return same27580(P)?law27580(s.country,s.year):'marry';}
function where27580(){
 const w=typeof inCountry27536==='function'?inCountry27536(s.country):'в стране';
 return w.charAt(0).toUpperCase()+w.slice(1);
}
function lawLine27580(P){const v=pairLaw27580(P);return v==='marry'?'':fill27580(T27580.law[v],P,{W:where27580()});}
function lawWhy27580(P){
 const v=pairLaw27580(P);
 return v==='none'?fill27580(T27580.law.whyNone,P,{W:where27580()}):v==='cert'?fill27580(T27580.law.whyCert,P,{W:where27580()}):'';
}
function withShow27580(match,edit,fn){
 const old=show;let done=false;
 const tmp=function(title,text,opts,...r){
  if(!done&&match(String(title||''))){done=true;try{const x=edit(String(title||''),text,opts||[]);if(x){text=x.text;opts=x.opts;}}catch(e){console.error(e);}}
  return old.call(this,title,text,opts,...r);
 };
 show=tmp;
 try{return fn();}finally{if(show===tmp)show=old;}
}
function cert27580(id){
 const P=living(id);
 if(!P||s.dead||currentPartner()?.id!==P.id||P.cert27580||pairLaw27580(P)!=='cert')return;
 P.cert27580={t:t27580()};
 try{remember(P,'вы получили сертификат партнёрства');}catch(e){}
 log(fill27580(T27580.law.certTitle,P),fill27580(T27580.law.certText,P),'Семья',true);
 save();
}
if(B27580.marriageDialog)marriageDialog=function(id,...a){
 const P=living(id);
 if(!P||P.married||currentPartner()?.id!==P.id||pairLaw27580(P)==='marry')return B27580.marriageDialog.call(this,id,...a);
 const v=pairLaw27580(P);
 return withShow27580(t=>/^Предложить брак · /.test(t),(t,text,opts)=>{
  let list=opts.map(o=>{
   if(!o||o.label!=='Сделать предложение')return o;
   if(v==='union')return {...o,hint:[T27580.law.hintUnion,o.hint].filter(Boolean).join(' · ')};
   const why=lawWhy27580(P);
   return {...o,disabled:true,hint:why,why};
  });
  if(v==='cert'){
   const have=!!P.cert27580;
   const add={label:T27580.law.certBtn,hint:have?T27580.law.certHave:T27580.law.certHint,disabled:have,why:have?T27580.law.certHave:'',fn:()=>cert27580(P.id)};
   const i=list.findIndex(o=>o?.label==='Сделать предложение');
   list=[...list.slice(0,i+1),add,...list.slice(i+1)];
  }
  // Под серой кнопкой — без «Помогает…/Мешает…» 316: шанса нет, есть закон.
  const body=v==='union'?String(text||''):String(text||'').split('\n').filter(l=>!/^(Помогает|Мешает): /.test(l)).join('\n').replace(/ ?(Помогает|Мешает): [^\n]*$/,'');
  return {text:(body?body+'\n':'')+lawLine27580(P),opts:list};
 },()=>B27580.marriageDialog.call(this,id,...a));
};
if(B27580.initiativeWhy68)initiativeWhy68=function(p,kind,...a){
 if(kind==='marry'&&p&&!p.married){const w=lawWhy27580(p);if(w)return w;}
 return B27580.initiativeWhy68.call(this,p,kind,...a);
};

// ---------- Брак заключён: союз и свадьба ----------
function married27580(P){
 const W=s.wed27580;
 if(!P||s.age<18||W?.pid===P.id&&(W.st==='open'||W.st==='paid'))return;
 const t=t27580();
 s.wed27580={pid:P.id,t,until:t+wedCfg27580.term,st:'open'};
}
if(B27580.log)log=function(title,text,...r){
 try{
  if((title==='Теперь в браке'||title==='Вы приняли предложение')&&s&&!s.dead){
   const P=currentPartner();
   if(P&&P.alive&&P.married&&String(text||'').startsWith(P.name)&&/брак/.test(String(text||''))){
    if(pairLaw27580(P)==='union'){
     P.union27580={t:t27580()};
     try{const m=P.memories||[],i=m.length-1;if(i>=0&&/(вы заключили брак|приняли предложение о браке)$/.test(m[i]))m[i]=m[i].replace(/(вы заключили брак|приняли предложение о браке)$/,T27580.law.unionMem);}catch(e){}
     title=T27580.law.unionTitle;
     text=String(text).replace('теперь вы в браке','теперь у вас гражданский союз').replace('вы договорились о браке','вы заключили гражданский союз');
    }
    married27580(P);
   }
  }
 }catch(e){console.error(e);}
 return B27580.log.call(this,title,text,...r);
};

// ---------- 3. «Подождать · год» ----------
function wait27580(id){
 const z=typeof initiatives68==='function'?initiatives68():null,q=z?.offers.find(x=>x.id===id),P=q&&living(q.person);
 if(!q||q.status!=='offered'||!P||!['marry','children'].includes(q.kind))return;
 const t=t27580(),until=t+wedCfg27580.wait;
 q.status='declined';q.wait27580=until;
 z.cooldowns[P.id+':'+q.kind]=until;
 (z.wait27580??=[]).push({id:P.id,kind:q.kind,until});
 try{remember(P,T27580.wait.mem);}catch(e){}
 const D=typeof inMonth273==='function'?inMonth273(until):'через год';
 log(fill27580(T27580.wait.title,P),fill27580(T27580.wait[q.kind],P,{D}),'Отношения',true);
 save();
 try{render();}catch(e){}
}
if(B27580.initiativeMenu68)initiativeMenu68=function(id,...rest){
 const q=typeof initiatives68==='function'?initiatives68().offers.find(x=>x.id===id):null,P=q&&living(q.person);
 if(!q||!['marry','children'].includes(q.kind)||!P||currentPartner()?.id!==P.id||!(typeof initiativeValid68!=='function'||initiativeValid68(q)))return B27580.initiativeMenu68.call(this,id,...rest);
 const D=typeof inMonth273==='function'?inMonth273(t27580()+wedCfg27580.wait):'';
 return withShow27580(()=>true,(t,text,opts)=>{
  if(!opts.some(o=>o?.label==='Согласиться'))return null;
  const add={label:T27580.wait.btn,hint:fill27580(T27580.wait.hint,P,{D}),fn:()=>wait27580(id)};
  const i=opts.findIndex(o=>o?.label==='Открыть карточку');
  return {text,opts:i>=0?[...opts.slice(0,i),add,...opts.slice(i)]:[...opts,add]};
 },()=>B27580.initiativeMenu68.call(this,id,...rest));
};
// «Подождать» — не отказ: правило 275.75 «после отказа — не раньше 36 мес. × число отказов» отложенные предложения не видит.
const offer27580=typeof offerInitiative68==='function'?offerInitiative68:null;
if(offer27580)offerInitiative68=function(p,kind,...rest){
 const z=s?.initiatives68,hid=p&&Array.isArray(z?.offers)?z.offers.filter(x=>x?.wait27580&&x.person===p.id&&x.kind===kind):[];
 if(!hid.length)return offer27580.call(this,p,kind,...rest);
 z.offers=z.offers.filter(x=>!hid.includes(x));
 try{return offer27580.call(this,p,kind,...rest);}
 finally{z.offers=[...hid,...z.offers].sort((x,y)=>(x.created??0)-(y.created??0));}
};
function waitMonth27580(){
 const z=s?.initiatives68,list=z?.wait27580;
 if(!Array.isArray(list)||!list.length)return;
 const t=t27580(),keep=[];
 for(const w of list){
  if(t<w.until){keep.push(w);continue;}
  const P=living(w.id);
  if(!P||currentPartner()?.id!==P.id||(w.kind==='marry'&&P.married))continue;
  // Обещанное возвращение: бросок готовности 316 на этот вызов не идёт (разговор обещан), остальные причины держат.
  let q=null;const H=typeof h316==='function'?h316:null;
  if(H)h316=k=>/^ini\|marry\|/.test(String(k))?0:H(k);
  try{q=offerInitiative68(P,w.kind);}catch(e){console.error(e);}
  finally{if(H)h316=H;}
  if(q){q.back27580=1;continue;}
  if(t<w.until+wedCfg27580.waitTry){keep.push(w);continue;}
  log(fill27580(T27580.wait.lostTitle,P),fill27580(w.kind==='marry'?T27580.wait.lostMarry:T27580.wait.lostChildren,P),'Отношения',true);
 }
 z.wait27580=keep;
}

// ---------- 4. Своя свадьба ----------
function wedOpen27580(){
 const W=s?.wed27580;if(!W||W.st!=='open'||s.dead)return null;
 const P=living(W.pid);
 if(!P||!P.married||currentPartner()?.id!==P.id||t27580()>=W.until)return null;
 return P;
}
function wedQuote27580(fmt,n,cc=s?.country){
 const C=wedCfg27580[fmt]||wedCfg27580.sign,cost=countries[cc]?.cost||0,m=fmt==='party'?(wedCountry27580[cc]?.[0]||1):1;
 const base=Math.round(cost*C.base*m),per=Math.round(cost*C.guest*m),k=Math.max(0,Math.min(C.max,n|0));
 return {base,per,n:k,total:base+per*k};
}
function wedPool27580(P){
 const out=(s.people||[]).filter(p=>p&&p.alive&&p.id!==P.id&&p.id!=='player'&&(p.country||s.country)===s.country&&p.role!=='Бывший партнер'
  &&!(typeof archived27527==='function'&&archived27527(p))
  &&((typeof relative2757==='function'&&relative2757(p))||['Друг','Близкий друг'].includes(p.role)||(p.bond||0)>=50));
 return out.sort((a,b)=>(b.bond||0)-(a.bond||0)).slice(0,80);
}
function wedDraft27580(P){
 const sid=s.saveId||s.name;
 if(!draft27580||draft27580.pid!==P.id||draft27580.sid!==sid||draft27580.t!==s.wed27580?.t)draft27580={pid:P.id,sid,t:s.wed27580?.t,fmt:'dinner',guests:[]};
 return draft27580;
}
function wedNames27580(ids){
 const names=ids.map(id=>living(id)?.name).filter(Boolean);
 return names.length>6?names.slice(0,6).join(', ')+' и ещё '+(names.length-6):names.join(', ');
}
function wedMenu27580(){
 const P=wedOpen27580();if(!P)return;
 const d=wedDraft27580(P),C=wedCfg27580,pool=wedPool27580(P),ids=new Set(pool.map(p=>p.id));
 d.guests=d.guests.filter(id=>ids.has(id)).slice(0,C[d.fmt].max);
 const q=wedQuote27580(d.fmt,d.guests.length),at=t27580()+1,D=typeof inMonth273==='function'?inMonth273(at):'';
 const short=Math.max(0,q.total-Math.max(0,s.cash||0));
 const reopen=()=>wedMenu27580();
 const fmtOpts=['sign','dinner','party'].map(f=>({label:(d.fmt===f?T27580.wed.pick:'')+T27580.wed.fmt[f],
  hint:T27580.wed.fmtHint[f]+' · '+money(wedQuote27580(f,Math.min(d.guests.length,C[f].max)).total),
  fn:()=>{d.fmt=f;d.guests=d.guests.slice(0,C[f].max);reopen();}}));
 const spec={pool,isOn:p=>d.guests.includes(p.id),
  toggle:p=>{if(d.guests.includes(p.id))d.guests=d.guests.filter(x=>x!==p.id);else if(d.guests.length<C[d.fmt].max)d.guests.push(p.id);else if(typeof toast==='function')toast(fill27580(T27580.wed.full,P,{K:String(C[d.fmt].max)}));},
  label:p=>(d.guests.includes(p.id)?'✓ ':'Позвать · ')+p.name,reopen,
  othersTitle:T27580.wed.othersTitle,othersText:()=>fill27580(T27580.wed.othersText,P,{G:wedNames27580(d.guests)||T27580.wed.nobody})};
 let guests=[];
 try{if(typeof guestPicker27517==='function')guests=guestPicker27517(spec).opts;}catch(e){console.error(e);}
 const why=short>0?fill27580(T27580.wed.short,P,{S:money(short)}):'';
 const opts=[{label:T27580.wed.pay,hint:why||fill27580(T27580.wed.payHint,P,{S:money(q.total)}),disabled:short>0,why,fn:()=>payWed27580()},
  ...fmtOpts,...guests,
  {label:T27580.wed.none,hint:T27580.wed.noneHint,fn:()=>noneWed27580()},
  {label:T27580.wed.later,fn:()=>{}}];
 if(typeof nextCard273!=='undefined')nextCard273={kind:'wed27580',area:'Семья',build:()=>{
  const card={rows:[],need:[],more:[],main:[T27580.wed.pay],foot:[T27580.wed.none,T27580.wed.later],
   settings:[/^(✓ )?(Роспись вдвоём|Ужин с близкими|Праздник)$/,/^(✓ |Позвать · )/,'Другие…'],settingsTitle:'Формат и гости'};
  card.rows.push({label:T27580.wed.rowFmt,value:T27580.wed.fmt[d.fmt]});
  card.rows.push({label:T27580.wed.rowGuests,value:wedNames27580(d.guests)||T27580.wed.nobody,note:d.guests.length+' из '+C[d.fmt].max});
  card.rows.push({label:T27580.wed.rowPrice,value:money(q.total),note:q.per?fill27580(T27580.wed.priceNote,P,{S:money(q.base),G:money(q.per)}):''});
  card.rows.push({label:T27580.wed.rowWhen,value:D});
  if(short>0)card.need.push({text:why,when:fill27580(T27580.wed.have,P,{S:money(Math.max(0,s.cash||0))})});
  card.more.push({title:'Как это устроено',text:T27580.wed.more});
  return card;
 }};
 try{return show(fill27580(T27580.wed.title,P),fill27580(T27580.wed.text,P,{D}),opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
function payWed27580(){
 const P=wedOpen27580();if(!P)return false;
 const d=wedDraft27580(P),q=wedQuote27580(d.fmt,d.guests.length);
 if(!(s.cash>=q.total)){if(typeof toast==='function')toast(fill27580(T27580.wed.short,P,{S:money(q.total-Math.max(0,s.cash||0))}));return false;}
 if(!spend231(q.total,'Свадьба'))return false;
 Object.assign(s.wed27580,{st:'paid',fmt:d.fmt,guests:d.guests.slice(0,q.n),amt:q.total,paid:t27580(),at:t27580()+1});
 draft27580=null;
 save();
 return true;
}
function noneWed27580(){
 const P=wedOpen27580();if(!P)return;
 s.wed27580.st='none';draft27580=null;
 log(fill27580(T27580.wed.noneRec,P),fill27580(T27580.wed.noneText,P),'Семья',true);
 save();
}
function parents27580(){
 return (s.people||[]).filter(p=>p&&p.alive&&['Мать','Отец'].includes(p.role)&&(p.country||s.country)===s.country);
}
function wedMonth27580(){
 const W=s?.wed27580;if(!W||s.dead)return;
 const t=t27580();
 if(W.st==='open'&&t>=W.until){W.st='expired';return;}
 if(W.st!=='paid'||t<W.at)return;
 const P=living(W.pid);
 if(!P||!P.married||P.alive===false){
  W.st='lost';
  const X=P||(s.people||[]).find(p=>p?.id===W.pid);
  if(X)log(fill27580(T27580.wed.lostRec,X),fill27580(X.alive===false?T27580.wed.lostDead:T27580.wed.lostText,X),'Семья',true);
  return;
 }
 const C=wedCfg27580[W.fmt]||wedCfg27580.sign,guests=(W.guests||[]).map(living).filter(Boolean);
 W.st='done';W.done=t;
 s.mood=Math.max(0,Math.min(100,(s.mood??50)+C.mood));
 calm27580(()=>{
  try{rel(P,{affection:wedCfg27580.affection});}catch(e){}
  try{remember(P,T27580.wed.partnerMem);}catch(e){}
  for(const g of guests){try{rel(g,{affection:wedCfg27580.guestAff});remember(g,fill27580(T27580.wed.guestMem,g));}catch(e){}}
  if(W.fmt!=='sign')for(const p of parents27580())if(!guests.includes(p)){try{rel(p,{strain:wedCfg27580.hurt});remember(p,T27580.wed.hurtMem);}catch(e){}}
 });
 const G=wedNames27580(guests.map(g=>g.id)),R=T27580.wed.rec;
 const text=W.fmt==='sign'?R.sign:W.fmt==='dinner'?(G?R.dinner:R.sign):(guests.length>=8?R.party:G?R.partyFew:R.sign);
 log(T27580.wed.recTitle,fill27580(text,P,{G,K:String(guests.length)}),'Семья',true);
}
if(B27580.autonomousMonth)autonomousMonth=function(...a){
 const out=B27580.autonomousMonth.apply(this,a);
 try{if(s&&!s.dead){wedMonth27580();waitMonth27580();}}catch(e){console.error(e);}
 return out;
};

// «Ожидают ответа»: «Ваша свадьба · Имя» — до года после брака, время не останавливает.
function items27580(){
 const P=wedOpen27580();if(!P)return [];
 const W=s.wed27580,it={ref:{kind:'wed27580',id:P.id},q:{person:P.id,kind:'wed27580',status:'offered'},title:fill27580(T27580.wed.item,P),note:T27580.wed.note,expires:W.until};
 if(typeof snoozed270==='function'&&snoozed270(it.ref,it.q))return [];
 return [it];
}
if(B27580.decisionItems24)decisionItems24=function(...a){
 const list=B27580.decisionItems24.apply(this,a);
 try{
  const add=items27580();
  if(!Array.isArray(list)||!add.length)return list;
  const i=list.findIndex(x=>x?.ref?.kind==='thought2771');
  return i>=0?[...list.slice(0,i),...add,...list.slice(i)]:[...list,...add];
 }catch(e){console.error(e);return list;}
};
if(B27580.decisionRecord24)decisionRecord24=function(ref,...a){return ref?.kind==='wed27580'?{person:ref.id,kind:'wed27580',status:'offered'}:B27580.decisionRecord24.call(this,ref,...a);};
if(B27580.decisionActive24)decisionActive24=function(ref,...a){return ref?.kind==='wed27580'?items27580().some(i=>i.ref.id===ref.id):B27580.decisionActive24.call(this,ref,...a);};
if(B27580.openDecision24)openDecision24=function(kind,id,...a){return kind==='wed27580'?wedMenu27580():B27580.openDecision24.call(this,kind,id,...a);};
if(B27580.dismissKind59)dismissKind59=function(ref,...a){return ref?.kind==='wed27580'?(decisionActive24(ref)?'snooze':null):B27580.dismissKind59.call(this,ref,...a);};
if(B27580.topic270)topic270=function(ref,q,...a){return ref?.kind==='wed27580'?'wed27580':B27580.topic270.call(this,ref,q,...a);};

// Продолжение 274: свадьба и ожидание разговора — дела прежнего героя.
if(B27580.transformLife274)transformLife274=function(F,O,...rest){
 const out=B27580.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O){if(F.wed27580)delete F.wed27580;if(F.initiatives68?.wait27580)delete F.initiatives68.wait27580;}}catch(e){console.error(e);}
 return out;
};
