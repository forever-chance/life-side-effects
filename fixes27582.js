// 275.82 «Завещание и благотворительность» (пункт 16 бэклога 05.12).
// Завещание героя: части (доли всего наследства) людям и фонду, жильё и деньги от продажи дела — одному человеку,
// питомцы — кому. Исполняется в наследстве героя (estates58 finalizePlayerEstate58): долги — как раньше первыми, потом
// план по стоимости: жильё целиком назначенному, остальное по частям, фонду — деньгами (его доля жилья и машины
// продаётся), обязательная доля по стране (forced27582) добирается у остальных. Виден в s.ending, в записи
// «Имущество после утраты», в продолжении (inheritanceNote274) и в финале 309 (факты will27582, charity27582).
// Благотворительность при жизни: разовое пожертвование (по нажатию) и ежемесячный перевод — строка «Пожертвование · …»
// в lines27514 (через lifestyleBase282: образ жизни 282 видит её обязательной), списание — сразу после месяца той же
// функцией, monthlyBudget — at27514(1, …): прогноз = факт. Налогового вычета нет (следующей сборкой).
// Случайные числа игры не тратятся, отрисовка и окна не пишут (черновик завещания и выбор фонда — память страницы).
const B27582={
 finalizePlayerEstate58:typeof finalizePlayerEstate58==='function'?finalizePlayerEstate58:null,
 claimEstate58:typeof claimEstate58==='function'?claimEstate58:null,
 creditEstate58:typeof creditEstate58==='function'?creditEstate58:null,
 estateAlive58:typeof estateAlive58==='function'?estateAlive58:null,
 defaultPetHome58:typeof defaultPetHome58==='function'?defaultPetHome58:null,
 inheritanceNote274:typeof inheritanceNote274==='function'?inheritanceNote274:null,
 lines27514:typeof lines27514==='function'?lines27514:null,
 monthlyBudget:typeof monthlyBudget==='function'?monthlyBudget:null,
 monthlyFinance:typeof monthlyFinance==='function'?monthlyFinance:null,
 advanceMonth:typeof advanceMonth==='function'?advanceMonth:null,
 rollYear:typeof rollYear==='function'?rollYear:null,
 estateCaseMenu58:typeof estateCaseMenu58==='function'?estateCaseMenu58:null,
 actionCatalog24:typeof actionCatalog24==='function'?actionCatalog24:null,
 facts309:typeof facts309==='function'?facts309:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null
};
const CH27582='charity27582';
function fin27582(v){v=Number(v);return Number.isFinite(v)?v:0;}
function money27582(v){return typeof money==='function'?money(v):String(Math.round(v));}
function fill27582(str,P,v={}){
 return String(str??'').replace(/\{([A-Z])\}/g,(m,k)=>k==='N'&&v.N==null?(P?.name||''):(v[k]??''))
  .replace(/<([^|<>]*)\|([^|<>]*)>/g,(m,a,b)=>P?.gender==='f'?b:a);
}
function pct27582(x){return Math.round(fin27582(x)*100);}
function frac27582(x){const t={0.5:'половины',0.25:'четверти',0.75:'трёх четвертей'};const k=Math.round(x*1000)/1000;return t[k]||(Math.abs(k-2/3)<.01?'двух третей':Math.abs(k-1/3)<.01?'трети':Math.abs(k-1)<.01?'всей':pct27582(x)+'%');}
function law27582(cc=s?.country){return forced27582[cc]||{free:true,c:'C'};}
function person27582(id){return id===CH27582?null:(s.people||[]).find(p=>p&&p.id===id)||null;}
function alive27582(id){if(id===CH27582)return true;const p=person27582(id);return !!p&&p.alive!==false;}
function fundName27582(k){return funds27582[k]||funds27582.kids;}
function role27582(p){try{if(typeof kinLabel2757==='function')return kinLabel2757(p)||p.role||'';}catch(e){}return p?.role||'';}
// ---------- обязательная доля ----------
// Кому и сколько (доля всего наследства) по закону страны cc: от наследников по закону (heirs58).
function forcedRows27582(cc=s?.country){
 const L=law27582(cc);if(L.free||typeof heirs58!=='function')return [];
 let rows=[];try{rows=heirs58('player').filter(r=>r.person!=='community'&&alive27582(r.person));}catch(e){return [];}
 let sp=null,pars=[];try{sp=spouse58('player');}catch(e){}try{pars=heroParents58();}catch(e){}
 const kind=id=>id===sp?'sp':pars.includes(id)?'pa':'d';
 const nD=rows.filter(r=>kind(r.person)==='d').length,out=[];
 for(const r of rows){
  const p=person27582(r.person),k=kind(r.person),age=fin27582(p?.age);let f=0;
  if(L.islam)f=2/3;
  else if(k==='d'){if(L.minorOnly&&!(age<18))f=0;else if(L.dN)f=0;else f=L.dMinor&&age<18?L.dMinor:(L.d||0);}
  else if(k==='sp'){if(L.spAbs)f=0;else if(L.spNoKids&&nD)f=0;else if(L.old&&age<L.old)f=0;else f=L.sp||0;}
  else {if(L.old&&age<L.old)f=0;else f=L.pa||0;}
  let req=r.share*f;
  if(k==='d'&&L.dN&&!L.minorOnly&&nD)req=L.dN[Math.min(nD,3)-1]/nD;
  if(k==='sp'&&L.spAbs)req=L.spAbs;
  if(req>1e-6)out.push({person:r.person,req:Math.min(1,req)});
 }
 return out;
}
/* 275.83: «2 части», а не «2 ч.» (читалось как часы) */
function partsW27582(n){n=Math.round(n||0);const a=n%10,b=n%100;return n+' '+(a===1&&b!==11?'часть':a>=2&&a<=4&&(b<12||b>14)?'части':'частей');}
/* 275.83: доля 1 — «всё, что причитается по закону», а не «не меньше всей своей доли» */
function all27582(x){return Math.abs((x||0)-1)<.01;}
function lawText27582(cc=s?.country){
 const L=law27582(cc),T=T27582;
 if(L.free)return T.lawFree;
 if(L.islam)return T.lawIslam;
 const parts=[];
 if(L.dN)parts.push(fill27582(T.lawKidsN,null,{A:frac27582(L.dN[0]),B:frac27582(L.dN[1]),C:frac27582(L.dN[2])}));
 else if(L.d)parts.push(all27582(L.d)?(L.minorOnly?T.lawKidsMinorAll:T.lawKidsAll):fill27582(L.minorOnly?T.lawKidsMinor:T.lawKids,null,{P:frac27582(L.d)}));
 if(L.spAbs)parts.push(fill27582(T.lawSpAbs,null,{P:frac27582(L.spAbs)}));
 else if(L.sp)parts.push(all27582(L.sp)&&!L.spNoKids?T.lawSpAll:fill27582(L.spNoKids?T.lawSpNoKids:T.lawSp,null,{P:frac27582(L.sp)}));
 if(L.pa)parts.push(all27582(L.pa)?T.lawPaAll:fill27582(T.lawPa,null,{P:frac27582(L.pa)}));
 if(L.old)parts.push(fill27582(T.lawOld,null,{A:typeof years==='function'?years(L.old):L.old+' лет'}));
 const t=parts.join('; ');
 return t.charAt(0).toUpperCase()+t.slice(1)+'.';
}
// ---------- план по стоимости ----------
// W — завещание {rows:[{who,parts}], charity:{parts,fund}, home, biz}; T — всё наследство, Vh — жильё, B — деньги дела.
// Возвращает Map кто → стоимость и список добавок по обязательной доле. Чистая функция (считает и превью окна).
function planValues27582(W,T,Vh,B,cc){
 const vals=new Map(),add=(k,v)=>vals.set(k,(vals.get(k)||0)+v);
 const rows=(W.rows||[]).filter(r=>r.parts>0&&alive27582(r.who)).map(r=>({who:r.who,parts:r.parts}));
 if(W.charity?.parts>0)rows.push({who:CH27582,parts:W.charity.parts});
 let rest=Math.max(0,T);
 const home=W.home&&alive27582(W.home)?W.home:null,biz=W.biz&&alive27582(W.biz)?W.biz:null;
 for(const r of rows)vals.set(r.who,0);
 if(home&&Vh>0){const v=Math.min(Vh,rest);add(home,v);rest-=v;}
 if(biz&&B>0){const v=Math.min(B,rest);add(biz,v);rest-=v;}
 const P=rows.reduce((n,r)=>n+r.parts,0);
 if(P>0)for(const r of rows)add(r.who,rest*r.parts/P);
 else if(rest>0){
  // Частей нет (только жильё или дело одному): остальное — по закону; наследников нет — тому, кому жильё или дело.
  const h=heirsLaw27582();
  if(h.length)for(const r of h)add(r.person,rest*r.share);else if(home||biz)add(home||biz,rest);
 }
 // Обязательная доля: недостающее — у тех, кто получает больше своей обязательной, пропорционально излишку; сначала
 // из долей по частям, и только если их не хватит — из жилья и денег дела, оставленных одному человеку.
 const forced=[],F=forcedRows27582(cc);
 const req=new Map(F.map(f=>[f.person,f.req*T]));
 const spec=new Map();if(home&&Vh>0)spec.set(home,Math.min(Vh,T));if(biz&&B>0)spec.set(biz,(spec.get(biz)||0)+Math.min(B,Math.max(0,T-(spec.get(home)||0))));
 let need=0;const def=new Map();
 for(const [k,r] of req){const d=r-(vals.get(k)||0);if(d>1e-6){def.set(k,d);need+=d;}}
 if(need>0){
  let left=need;
  for(const pass of [1,2]){
   if(left<=1e-6)break;
   let avail=0;const don=[];
   for(const [k,v] of vals){if(def.has(k))continue;const floor=Math.max(req.get(k)||0,pass===1?(spec.get(k)||0):0),a=v-floor;if(a>1e-6){don.push([k,a]);avail+=a;}}
   if(avail<=0)continue;
   const take=Math.min(left,avail);
   for(const [k,a] of don)vals.set(k,vals.get(k)-a*take/avail);
   left-=take;
  }
  const got=need-left;
  for(const [k,d] of def){const g=d*got/need;add(k,g);forced.push({who:k,add:g,req:req.get(k)});}
 }
 return {vals,forced,T,home,biz};
}
function heirsLaw27582(){let h=[];try{h=heirs58('player').filter(r=>r.person!=='community'&&alive27582(r.person));}catch(e){}const n=h.reduce((a,r)=>a+r.share,0);return n>0?h.map(r=>({person:r.person,share:r.share/n})):[];}
// Наследство сейчас — для окна (примерно): деньги, жильё, дело по оценке, доли в жилье родных, машины, минус долги.
function estateNow27582(){
 let cash=Math.max(0,fin27582(s.cash)),home=0,biz=0,other=0,debt=0;
 // Доля в общем доме (274): share274 — пометка, часть — в записи estates58; доли в жилье родных — из записей estates58.
 for(const p of s.properties||[]){let part=1;if(p.share274){try{part=fin27582(estateAsset58(p.familyRecord58)?.owners?.player);}catch(e){part=0;}}home+=fin27582(typeof propertyValue==='function'?propertyValue(p):p.price)*part;}
 try{for(const a of estates58().assets)if(a.type==='property'&&(a.owners.player||0)>0&&!(s.properties||[]).some(p=>p.id===a.property?.id))home+=fin27582(assetValue58(a))*a.owners.player;}catch(e){}
 try{for(const b of (typeof ownedEnterprises168==='function'?ownedEnterprises168():[]))biz+=Math.max(0,fin27582(bzEstateValue27512(b).total));}catch(e){}
 try{for(const a of estates58().assets)if(a.type!=='property'&&(a.owners.player||0)>0)other+=fin27582(assetValue58(a))*a.owners.player;}catch(e){}
 for(const d of s.debts||[])debt+=Math.max(0,fin27582(d.balance));
 const T=Math.max(0,cash+home+biz+other-debt);
 return {T,Vh:Math.min(home,T),B:Math.min(biz,T)};
}
// ---------- исполнение ----------
let active27582=null;
function rowsAlive27582(W){
 const ids=new Set();
 for(const r of W.rows||[])if(r.parts>0&&alive27582(r.who))ids.add(r.who);
 if(W.charity?.parts>0)ids.add(CH27582);
 for(const k of [W.home,W.biz])if(k&&alive27582(k))ids.add(k);
 return ids;
}
function plan27582(q){
 if(q.will27582?.alloc)return q.will27582;
 const W=active27582,cc=q.country||s.country;
 const C=Math.max(0,fin27582(q.distributable));
 const pool=[];let Vh=0,VP=0;
 (q.claims||[]).forEach((c,i)=>{const a=estateAsset58(c.asset),held=a?.owners?.['estate:'+q.id]||0;if(!a||held<=1e-9)return;const v=fin27582(assetValue58(a,cc))*held;pool.push({i,a,held,v,home:a.type==='property'});if(a.type==='property')Vh+=v;});
 const B=Math.min(C,(q.business27512||[]).reduce((n,x)=>n+fin27582(x.amount),0));
 const T=C+pool.reduce((n,x)=>n+x.v,0);
 const P=planValues27582(W,T,Vh,B,cc);
 const homeTo=P.home&&Vh>0&&(P.vals.get(P.home)||0)>=Vh-1e-6?P.home:null;
 const need=new Map();for(const [k,v] of P.vals)need.set(k,Math.max(0,v-(k===homeTo?Vh:0)));
 const alloc={};for(const k of P.vals.keys())alloc[k]={cash:0,parts:{}};
 const gen=pool.filter(x=>!(homeTo&&x.home));let VPg=gen.reduce((n,x)=>n+x.v,0);
 if(homeTo)for(const x of pool)if(x.home)alloc[homeTo].parts[x.i]=x.held;
 // Фонду — деньгами; недостающее — от продажи его доли общего имущества.
 let Cleft=C;
 const ch=need.get(CH27582)||0;
 if(ch>0){
  const cash=Math.min(ch,Cleft);Cleft-=cash;alloc[CH27582].cash=cash;
  const restCh=ch-cash,f=VPg>0?Math.min(1,restCh/VPg):0;
  if(f>0)for(const x of gen){const part=x.held*f;x.a.owners['estate:'+q.id]=Math.max(0,(x.a.owners['estate:'+q.id]||0)-part);x.a.owners['market:'+q.id]=(x.a.owners['market:'+q.id]||0)+part;try{syncEstateAsset58(x.a);}catch(e){}x.held-=part;x.v*=1-f;}
  alloc[CH27582].sold=restCh;
 }
 const others=[...need].filter(([k])=>k!==CH27582),R=others.reduce((n,[,v])=>n+v,0);
 if(R>0)for(const [k,v] of others){const f=v/R;alloc[k].cash=Cleft*f;for(const x of gen)alloc[k].parts[x.i]=(alloc[k].parts[x.i]||0)+x.held*f;}
 q.will27582={alloc,vals:Object.fromEntries(P.vals),forced:P.forced.map(f=>({who:f.who,add:f.add})),T,home:homeTo,biz:P.biz,fund:W.charity?.fund||null,pets:W.pets||null};
 for(const h of q.heirs||[])h.share=T>0?(P.vals.get(h.person)||0)/T:0;
 return q.will27582;
}
if(B27582.estateAlive58)estateAlive58=function(id,...a){return id===CH27582?true:B27582.estateAlive58.call(this,id,...a);};
if(B27582.creditEstate58)creditEstate58=function(person,amount,...a){
 if(person===CH27582)return Number.isFinite(amount)&&amount>=0;
 return B27582.creditEstate58.call(this,person,amount,...a);
};
if(B27582.claimEstate58)claimEstate58=function(q,h,...rest){
 if(!(active27582&&q&&q.person==='player'&&h&&h.status==='pending'))return B27582.claimEstate58.call(this,q,h,...rest);
 const W=plan27582(q),a=W.alloc[h.person]||{cash:0,parts:{}};
 const dist0=q.distributable,sh0=h.share,saved=(q.claims||[]).map(c=>c.share);
 let ok=false;
 try{
  q.distributable=a.cash;h.share=1;
  (q.claims||[]).forEach((c,i)=>{const held=estateAsset58(c.asset)?.owners?.['estate:'+q.id]||0;c.share=Math.min(held,a.parts[i]||0);});
  ok=B27582.claimEstate58.call(this,q,h,...rest);
 }finally{q.distributable=dist0;(q.claims||[]).forEach((c,i)=>{c.share=saved[i];});h.share=sh0;}
 if(ok){const pay=q.payments[q.payments.length-1];if(pay&&pay.person===h.person)pay.share=sh0;if(h.person===CH27582)h.cash=(W.vals[CH27582]||h.cash);}
 return ok;
};
if(B27582.defaultPetHome58)defaultPetHome58=function(offer,...a){
 try{
  const W=active27582,p=W?.pets?person27582(W.pets):null;
  if(W&&offer?.person==='player'&&p&&p.alive!==false&&fin27582(p.age)>=18){
   const r=petOfferRecord58(offer);
   if(r&&r.status==='waiting'){
    offer.status='otherHome';r.owner=p.id;r.status='owned';
    r.pet.notes=r.pet.notes||[];r.pet.notes.push('По завещанию живёт '+(p.gender==='f'?'у новой хозяйки':'у нового хозяина')+': '+p.name+'.');
    offer.will27582=true;return;
   }
  }
 }catch(e){console.error(e);}
 return B27582.defaultPetHome58.call(this,offer,...a);
};
function willLine27582(q){
 const W=q?.will27582;if(!W)return '';
 const parts=[];
 const vals=Object.entries(W.vals||{}).filter(([k,v])=>v>.5&&k!=='community').sort((a,b)=>b[1]-a[1]);
 for(const [k,v] of vals){
  const nm=k===CH27582?fundName27582(W.fund):person27582(k)?.name;if(!nm)continue;
  parts.push(nm+' — '+(k===CH27582?money27582(typeof localAmount16==='function'?localAmount16(v,q.country):v):pct27582(W.T>0?v/W.T:0)+'%'));
 }
 return parts.join(', ');
}
if(B27582.finalizePlayerEstate58)finalizePlayerEstate58=function(...args){
 const z=estates58(),W=s?.will27582;
 if(z.finalized||!W||!s.dead||!(s.age>=18))return B27582.finalizePlayerEstate58.apply(this,args);
 const ids=rowsAlive27582(W);
 if(!ids.size)return B27582.finalizePlayerEstate58.apply(this,args);
 for(const f of forcedRows27582(s.country))ids.add(f.person);
 if(!(W.rows||[]).some(r=>r.parts>0&&alive27582(r.who))&&!(W.charity?.parts>0))for(const r of heirsLaw27582())ids.add(r.person);
 const keep=z.will;z.will=[...ids].map(person=>({person,share:1/ids.size}));
 active27582=W;
 let out;
 try{out=B27582.finalizePlayerEstate58.apply(this,args);}finally{z.will=keep;active27582=null;}
 try{
  const q=z.cases.find(q=>q.person==='player');
  const X=q?.will27582?willLine27582(q):'';
  if(X){
   // Кому по плану ничего не досталось — не наследник. Делить нечего (долги съели всё) — наследники остаются как есть.
   const zero=new Set((q.heirs||[]).filter(h=>!((q.will27582.vals[h.person]||0)>.5)).map(h=>h.person));
   q.heirs=q.heirs.filter(h=>!zero.has(h.person));q.payments=(q.payments||[]).filter(p=>!zero.has(p.person));
   let line=fill27582(T27582.endLine,null,{X});
   for(const f of q.will27582.forced||[]){const p=person27582(f.who);if(p&&f.add>.5)line+=fill27582(T27582.endForced,p);}
   const end=s.ending||'',tail=' История этой жизни завершена.',i=end.lastIndexOf(tail);
   s.ending=i>=0?end.slice(0,i)+' '+line+end.slice(i):(end+' '+line).trim();
   const e=(s.log||[]).find(e=>e.title==='Имущество после утраты'&&e.decision24?.kind==='estate58'&&e.decision24.id===q.id)||(s.log||[]).find(e=>e.title==='Имущество после утраты');
   if(e&&!String(e.text).includes(line))e.text+=' '+line;
  }
 }catch(e){console.error(e);}
 return out;
};
if(B27582.inheritanceNote274)inheritanceNote274=function(q,id,...a){
 const t=B27582.inheritanceNote274.call(this,q,id,...a);
 return q?.will27582&&q.heirs?.some(h=>h.person===id)?t+T27582.noteWill:t;
};
// Дело о наследстве: фонд подписан своим именем, а не «Наследник».
if(B27582.estateCaseMenu58)estateCaseMenu58=function(id,...a){
 const q=(s.estates58?.cases||[]).find(q=>q.id===id);
 if(!q?.heirs?.some(h=>h.person===CH27582))return B27582.estateCaseMenu58.call(this,id,...a);
 const b=estatePerson58;estatePerson58=function(x,...r){return x===CH27582?{id:CH27582,name:fundName27582(q.will27582?.fund),alive:true}:b.call(this,x,...r);};
 try{return B27582.estateCaseMenu58.call(this,id,...a);}finally{estatePerson58=b;}
};
// ---------- окно «Завещание» ----------
let draft27582=null;
function candidates27582(){
 const C=will27582Cfg,list=(s.people||[]).filter(p=>p&&p.alive!==false&&p.id!=='player');
 const kin=p=>{try{return kin27(p)||p.role==='Партнер';}catch(e){return false;}};
 const fam=list.filter(kin),rest=list.filter(p=>!kin(p)&&fin27582(p.bond)>=C.bond).sort((a,b)=>fin27582(b.bond)-fin27582(a.bond));
 const out=[...fam.sort((a,b)=>fin27582(b.bond)-fin27582(a.bond)),...rest];
 const inWill=new Set((draft27582?.rows||[]).filter(r=>r.parts>0).map(r=>r.who));
 return out.filter((p,i)=>i<C.people||inWill.has(p.id));
}
function draftInit27582(){
 if(draft27582&&draft27582.save===s.saveId)return draft27582;
 const W=s.will27582,old=s.estates58?.will;
 draft27582={save:s.saveId,rows:W?W.rows.map(r=>({...r})):(old||[]).map(h=>({who:h.person,parts:1})),charity:{parts:W?.charity?.parts||0,fund:W?.charity?.fund||'kids'},home:W?.home||null,biz:W?.biz||null,pets:W?.pets||null};
 return draft27582;
}
function parts27582(id){return draft27582.rows.find(r=>r.who===id)?.parts||0;}
function bump27582(id){
 const r=draft27582.rows.find(r=>r.who===id);
 if(r)r.parts=(r.parts+1)%(will27582Cfg.maxParts+1);else draft27582.rows.push({who:id,parts:1});
 draft27582.rows=draft27582.rows.filter(r=>r.parts>0);
 willMenu27582(true);
}
function cycle27582(key,list){const i=list.indexOf(draft27582[key]);draft27582[key]=list[(i+1)%list.length];willMenu27582(true);}
function willMenu27582(keep){
 if(!s||s.dead)return;
 if(!keep)draft27582=null;
 const D=draftInit27582(),T=T27582,cc=s.country,M=will27582Cfg.maxParts;
 const ppl=candidates27582(),adults=ppl.filter(p=>fin27582(p.age)>=18);
 const own=s.properties||[],bz=(typeof ownedEnterprises168==='function'?ownedEnterprises168():[]),pets=(s.pets||[]).filter(p=>p.alive);
 const recips=[null,...new Set([...D.rows.filter(r=>r.parts>0).map(r=>r.who),...adults.map(p=>p.id)])];
 const nameOf=id=>id?person27582(id)?.name||'':'';
 const opts=[];
 for(const p of ppl)opts.push({label:fill27582(T.person,p,{K:partsW27582(parts27582(p.id))}),hint:fill27582(T.personHint,p,{R:role27582(p),M:String(M)}),fn:()=>bump27582(p.id)});
 opts.push({label:fill27582(T.fund,null,{K:partsW27582(D.charity.parts)}),hint:fill27582(T.fundHint,null,{F:fundName27582(D.charity.fund)}),fn:()=>{D.charity.parts=(D.charity.parts+1)%(M+1);willMenu27582(true);}});
 opts.push({label:fill27582(T.fundPick,null,{F:fundName27582(D.charity.fund)}),fn:()=>{const k=Object.keys(funds27582),i=k.indexOf(D.charity.fund);D.charity.fund=k[(i+1)%k.length];willMenu27582(true);}});
 if(own.length)opts.push({label:fill27582(T.home,null,{X:D.home?nameOf(D.home):T.homeShares}),hint:T.homeHint,fn:()=>cycle27582('home',recips)});
 if(bz.length)opts.push({label:fill27582(T.biz,null,{X:D.biz?nameOf(D.biz):T.homeShares}),hint:T.bizHint,fn:()=>cycle27582('biz',recips)});
 if(pets.length)opts.push({label:fill27582(T.pets,null,{X:D.pets?nameOf(D.pets):T.petsAuto}),hint:T.petsHint,fn:()=>cycle27582('pets',[null,...adults.map(p=>p.id)])});
 const empty=!D.rows.some(r=>r.parts>0)&&!(D.charity.parts>0)&&!D.home&&!D.biz;
 const whySave=s.age<18?T.whyAge:empty?T.whyEmpty:'';
 opts.push({label:T.save,disabled:!!whySave,why:whySave,hint:whySave,fn:()=>saveWill27582()});
 if(s.will27582)opts.push({label:T.cancel,fn:()=>cancelWill27582()});
 opts.push({label:T.back,fn:()=>{draft27582=null;if(typeof estatesMenu58==='function')estatesMenu58();}});
 // Превью: те же функции, что исполнят завещание.
 const E=estateNow27582(),P=planValues27582(D,E.T,E.Vh,E.B,cc);
 const share=[...P.vals].filter(([k,v])=>v>0&&k!=='community').sort((a,b)=>b[1]-a[1]).map(([k,v])=>(k===CH27582?fundName27582(D.charity.fund):nameOf(k))+' — '+pct27582(E.T>0?v/E.T:0)+'%');
 const F=forcedRows27582(cc);
 if(typeof nextCard273!=='undefined')nextCard273={kind:'will27582',area:'Семья',build:()=>{
  const card={rows:[],need:[],more:[],main:[T.save],foot:[T.back]};
  card.rows.push({label:T.rowWill,value:empty?T.textNone:share.join(', ')||'—'});
  card.rows.push({label:T.rowEstate,value:money27582(E.T),note:T.estateNote});
  card.rows.push({label:T.rowLaw,value:lawText27582(cc),note:T.sure[law27582(cc).c]||''});
  if(!law27582(cc).free)card.rows.push({label:T.rowForced,value:F.length?F.map(f=>fill27582(T.forced,person27582(f.person),{P:String(pct27582(f.req))})).join(' '):T.forcedNone});
  card.more.push({title:T.moreTitle,text:T.more});
  return card;
 }};
 try{return show(T.title,s.will27582||!empty?T.text:T.textNone,opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
function willSummary27582(W){
 const out=[];
 for(const r of W.rows||[]){const p=person27582(r.who);if(p&&r.parts>0)out.push(p.name+' — '+partsW27582(r.parts));}
 if(W.charity?.parts>0)out.push(fundName27582(W.charity.fund)+' — '+partsW27582(W.charity.parts));
 if(W.home)out.push('жильё — '+(person27582(W.home)?.name||''));
 if(W.biz)out.push('деньги дела — '+(person27582(W.biz)?.name||''));
 if(W.pets)out.push('питомцы — '+(person27582(W.pets)?.name||''));
 return out.join(', ');
}
function saveWill27582(){
 const D=draft27582;if(!D||s.dead||s.age<18)return false;
 const W={rows:D.rows.filter(r=>r.parts>0).map(r=>({who:r.who,parts:r.parts})),charity:{parts:D.charity.parts||0,fund:D.charity.fund||'kids'},home:D.home||null,biz:D.biz||null,pets:D.pets||null,t:s.clock.ticks,cc:s.country};
 if(!W.rows.length&&!W.charity.parts&&!W.home&&!W.biz)return false;
 s.will27582=W;
 try{estates58().will=null;}catch(e){}
 log(T27582.recSave,fill27582(T27582.recSaveText,null,{X:willSummary27582(W)}),'Семья',true);
 draft27582=null;
 try{save();}catch(e){}
 if(typeof estatesMenu58==='function')estatesMenu58();
 return true;
}
function cancelWill27582(){
 if(!s.will27582)return false;
 delete s.will27582;draft27582=null;
 try{estates58().will=null;}catch(e){}
 log(T27582.recCancel,T27582.recCancelText,'Семья',true);
 try{save();}catch(e){}
 if(typeof estatesMenu58==='function')estatesMenu58();
 return true;
}
willMenu58=function(){return willMenu27582();};
// ---------- благотворительность ----------
function ch27582(){return s.charity27582??={m:null,tot:{},n:0};}
function reserve27582(){return fin27582(c().cost)/12*will27582Cfg.reserve;}
function nice27582(v){v=fin27582(v);if(v<=0)return 0;const p=Math.pow(10,Math.max(0,Math.floor(Math.log10(v))-1));return Math.max(1,Math.round(v/p)*p);}
// Перевод месяца на тике, который спишет месяц (как строки lines27514): решение «хватит ли» принято в конце прошлого
// месяца (m.ok); в прогнозе дальше первого месяца — по прогнозному остатку на начало месяца (at27514Cash).
function due27582(){
 const m=s?.charity27582?.m;if(!m||s.dead||!(s.age>=18)||m.cc!==s.country)return 0;
 const t=s.clock.ticks;if(t<=m.t0||m.paid===t)return 0;
 if(typeof at27514Cash!=='undefined'&&Number.isFinite(at27514Cash))return at27514Cash>=m.amt+reserve27582()?m.amt:0;
 return m.ok===false?0:m.amt;
}
function lines27582(L){
 try{
  if(L&&!L.minor){const v=due27582();if(v>=.5)L.out.push({id:'charity27582',label:fill27582(T27582.line,null,{F:fundName27582(s.charity27582.m.fund)}),v,note:T27582.lineNote});}
 }catch(e){console.error(e);}
 return L;
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'){
 const b=lifestyleBase282.lines27514;
 lifestyleBase282.lines27514=function(...a){return lines27582(b.apply(this,a));};
}else if(B27582.lines27514)lines27514=function(...a){return lines27582(B27582.lines27514.apply(this,a));};
if(B27582.monthlyBudget)monthlyBudget=function(...a){
 const b=B27582.monthlyBudget.apply(this,a);
 try{
  if(b&&s?.charity27582?.m&&typeof at27514==='function'){
   const v=at27514(1,due27582);
   if(v>=.5){b.cost=fin27582(b.cost)+v;if(Number.isFinite(b.free))b.free-=v;}
  }
 }catch(e){console.error(e);}
 return b;
};
function addTot27582(v,cc){const z=ch27582();z.tot[cc]=fin27582(z.tot[cc])+v;z.n++;}
function charge27582(){
 const m=s?.charity27582?.m;if(!m||s.dead)return;
 const t=s.clock.ticks,v=due27582();
 if(v>=.5){
  const pay=Math.min(v,Math.max(0,fin27582(s.cash)));
  if(pay>0){s.cash-=pay;s.clock.spent=fin27582(s.clock.spent)+pay;if(Number.isFinite(s.clock.receiptFinance))s.clock.receiptFinance-=pay;addTot27582(pay,m.cc);}
  m.paid=t;
 }
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.monthlyFinance==='function'){
 const b=lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance=function(...a){const out=b.apply(this,a);try{charge27582();}catch(e){console.error(e);}return out;};
}
// Своё списание — только если нет lifestyleBase282 (тогда — сразу после месяца здесь).
if(B27582.monthlyFinance&&!(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.monthlyFinance==='function'))monthlyFinance=function(...a){
 const r=B27582.monthlyFinance.apply(this,a);
 try{charge27582();}catch(e){console.error(e);}
 return r;
};
// Хватит ли на следующий месяц — после всего хода (месяц, уход за родными, налог года), по остатку и ценам следующего
// месяца, как прогноз решает дальше первого месяца (остаток на начало месяца k, at27514 на его тике). Переезд в другую
// страну останавливает перевод.
function decide27582(){
 const m=s?.charity27582?.m;if(!m||s.dead)return;
 if(m.cc!==s.country){
  const z=ch27582(),sum=fin27582(z.tot[m.cc]);
  log(T27582.recAbroad,fill27582(T27582.recAbroadText,null,{F:fundName27582(m.fund),S:money27582(typeof localAmount16==='function'?localAmount16(sum,m.cc):sum)}),'Семья',true);
  z.m=null;return;
 }
 const res=typeof at27514==='function'?at27514(1,reserve27582):reserve27582();
 m.ok=fin27582(s.cash)>=m.amt+fin27582(res);
}
if(B27582.advanceMonth)advanceMonth=function(...a){const r=B27582.advanceMonth.apply(this,a);try{decide27582();}catch(e){console.error(e);}return r;};
if(B27582.rollYear)rollYear=function(...a){const r=B27582.rollYear.apply(this,a);try{decide27582();}catch(e){console.error(e);}return r;};
let fund27582=null;
function giveOnce27582(v){
 v=fin27582(v);if(!(v>0)||s.dead||s.age<18||fin27582(s.cash)<v)return false;
 const F=fund27582||s.charity27582?.m?.fund||'kids';
 s.cash-=v;addTot27582(v,s.country);
 log(fill27582(T27582.recOnce,null,{F:fundName27582(F)}),fill27582(T27582.recOnceText,null,{F:fundName27582(F),S:money27582(v)}),'Семья',true);
 try{save();}catch(e){}
 charityMenu27582(true);return true;
}
function setMonthly27582(v){
 v=fin27582(v);if(!(v>0)||s.dead||s.age<18)return false;
 const F=fund27582||'kids',z=ch27582();
 z.m={amt:v,cc:s.country,fund:F,t0:s.clock.ticks,ok:true,paid:null};decide27582();
 log(fill27582(T27582.recMonthly,null,{F:fundName27582(F)}),fill27582(T27582.recMonthlyText,null,{F:fundName27582(F),S:money27582(v)}),'Семья',true);
 try{save();}catch(e){}
 charityMenu27582(true);return true;
}
function stopMonthly27582(){
 const z=ch27582(),m=z.m;if(!m)return false;
 const sum=fin27582(z.tot[m.cc]);
 log(T27582.recStop,fill27582(T27582.recStopText,null,{F:fundName27582(m.fund),S:money27582(typeof localAmount16==='function'?localAmount16(sum,m.cc):sum)}),'Семья',true);
 z.m=null;try{save();}catch(e){}
 charityMenu27582(true);return true;
}
function total27582(cc=s?.country){
 const t=s?.charity27582?.tot||{};let n=0;
 for(const [k,v] of Object.entries(t))n+=fin27582(v)*(k===cc?1:fin27582(typeof fxRate86==='function'?fxRate86(k,cc):1));
 return n;
}
function charityMenu27582(keep){
 if(!s||s.dead)return;
 if(!keep)fund27582=null;
 const T=T27582,m=s.charity27582?.m,base=fin27582(c().cost)/12;
 const F=fund27582||m?.fund||'kids',cash=fin27582(s.cash);
 const why=s.age>=18?'':T.cWhyAge;
 const opts=[{label:fill27582(T.cFund,null,{F:fundName27582(F)}),hint:T.cFundHint,fn:()=>{const k=Object.keys(funds27582),i=k.indexOf(F);fund27582=k[(i+1)%k.length];charityMenu27582(true);}}];
 for(const k of will27582Cfg.once){const v=nice27582(base*k),w=why||(cash<v?fill27582(T.cOnceWhy,null,{S:money27582(v)}):'');opts.push({label:fill27582(T.cOnce,null,{S:money27582(v)}),disabled:!!w,why:w,hint:w,fn:()=>giveOnce27582(v)});}
 for(const k of will27582Cfg.monthly){const v=nice27582(base*k);if(m&&Math.abs(m.amt-v)<.5&&m.fund===F)continue;opts.push({label:fill27582(T.cMonthly,null,{S:money27582(v)}),disabled:!!why,why,hint:why||T.cMonthlyHint,fn:()=>setMonthly27582(v)});}
 if(m)opts.push({label:fill27582(T.cStop,null,{S:money27582(m.amt)}),fn:()=>stopMonthly27582()});
 opts.push({label:T.cClose,fn:()=>{fund27582=null;}});
 if(typeof nextCard273!=='undefined')nextCard273={kind:'charity27582',area:'Деньги',build:()=>{
  const card={rows:[],need:[],more:[],main:[fill27582(T.cOnce,null,{S:money27582(nice27582(base*will27582Cfg.once[1]))})],foot:[T.cClose]};
  card.rows.push({label:T.cRowNow,value:!m?T.cNowNone:fill27582(m.ok===false?T.cNowSkip:T.cNow,null,{S:money27582(m.amt),F:fundName27582(m.fund)})});
  const tot=total27582();if(tot>=.5)card.rows.push({label:T.cRowTotal,value:money27582(tot)});
  card.rows.push({label:T.cRowTax,value:T.cTax});
  return card;
 }};
 try{return show(T.cTitle,T.cText,opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
if(B27582.actionCatalog24)actionCatalog24=function(...a){
 const list=B27582.actionCatalog24.apply(this,a);
 try{
  const young=s&&s.age<18?'С 18 лет':'';
  list.push({id:'will27582',group:'Семья',label:T27582.actWill,keywords:T27582.actWillKeys,reason:young,fn:()=>willMenu27582()});
  list.push({id:'charity27582',group:'Люди',label:T27582.actCharity,keywords:T27582.actCharityKeys,reason:young,fn:()=>charityMenu27582()});
 }catch(e){console.error(e);}
 return list;
};
// ---------- продолжение 274: завещание и пожертвования — личное дело прежнего героя ----------
if(B27582.transformLife274)transformLife274=function(...a){
 const out=B27582.transformLife274.apply(this,a);
 try{if(s){delete s.will27582;delete s.charity27582;}}catch(e){}
 return out;
};
// ---------- финал 309 ----------
if(B27582.facts309)facts309=function(L,...rest){
 const out=B27582.facts309.call(this,L,...rest);
 try{
  const H=L?.H,cc=L?.cc,est=(H?.estates58?.cases||[]).find(q=>q?.person==='player'),W=est?.will27582;
  const cost=fin27582(countries?.[cc]?.cost);
  const mk=(k,text,score)=>({k,v:1,score:Math.round(score*100)/100,text:typeof f309cap==='function'?f309cap(text):text});
  if(W&&!L.child){
   const parts=[];
   for(const [k,v] of Object.entries(W.vals||{}).filter(([k,v])=>v>.5&&k!=='community').sort((a,b)=>b[1]-a[1])){
    const nm=k===CH27582?fundName27582(W.fund):(L.byId?.get(k)?.name||(H.people||[]).find(p=>p.id===k)?.name);if(!nm)continue;
    parts.push(nm+' — '+(k===CH27582&&typeof f309money==='function'?f309money(v,est.country||cc):pct27582(W.T>0?v/W.T:0)+'%'));
   }
   if(parts.length)out.push(mk('will27582',fill27582(T27582.fWill,null,{X:parts.join(', ')}),1.3+(W.vals?.[CH27582]>0?.3:0)));
  }
  const t=H?.charity27582?.tot;
  if(t&&!L.child){
   let n=0;for(const [k,v] of Object.entries(t))n+=fin27582(v)*(k===cc?1:fin27582(typeof fxRate86==='function'?fxRate86(k,cc):1));
   if(n>=.5&&cost>0)out.push(mk('charity27582',fill27582(T27582.fCharity,null,{X:typeof f309money==='function'?f309money(n,cc):money27582(n)}),.9+Math.min(2,n/cost)));
  }
  out.sort((a,b)=>b.score-a.score||a.k.localeCompare(b.k));
 }catch(e){console.error(e);}
 return out;
};
