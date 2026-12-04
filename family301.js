// 301: Деньги родителей — расходы на детей (решение владелицы 04.12, owner-requests п. 104; причина — CHANGES-298.txt).
// Родители героя (family17 familyMonthly17) и взрослая родня с детьми (family27 — кошельки родни) копили деньги без
// расходов на детей: у «низкого достатка» к 18 годам героя запас родителей — 10–20 годовых расходов взрослого, и
// бедность 298 почти не наступала (запас / 36 в месяц к доходу, от 60 месяцев нужд — бедности нет).
//
// Теперь каждый ребёнок до 18, который живёт с родителем (тот же город и страна), каждый месяц обходится родителям в
// cost страны / 12 × (доля по возрасту + комната + сад с 1 до 5 / школа с 6 до 17 по стране) — family301-data.js;
// из этого вычитается пособие на детей (childAllowance150) и, если доход семьи ниже пола страны, доплата до пола
// (социальная помощь 283 — как пол в ступени бедности 298). Делят поровну родители, которые живут с ребёнком.
// Герой до 18 — ребёнок родителей, пока живёт у них (как atHome289/homeParents298); после развода (separation132,
// childhood131) за него платит тот, с кем он живёт (второй — алименты, как было).
//
// Одна чистая функция kidsBill301() на текущем тике (возраст — как у всех, в день рождения героя; at27514 сдвигает его в
// прогнозе, цены — геттеры 294). У родителей героя сумма ложится в finance17.obligations — на время вызова: месяц
// (familyMonthly17), доля родителей за жильё героя у них (household27514 — с ней и прогноз fcPar27563/parentCredit27563,
// и monthlyBudget), помощь на жизнь (supportParents68 → livingQuote68, payLiving68) и на учёбу (educationSupport17,
// supportOdds2733) видят одно и то же; в сохранение obligations не меняется. Родня с детьми (сестра, брат героя и т. д.) —
// из своего кошелька family27 в тот же месяц.
// Старое сохранение: накопленное не трогается, расходы — с первого месяца после открытия. Случайные числа не тратятся.
const B301={familyMonthly17,household27514:typeof household27514==='function'?household27514:null,supportParents68:typeof supportParents68==='function'?supportParents68:null,educationSupport17,supportOdds2733:typeof supportOdds2733==='function'?supportOdds2733:null};
function fin301(v){return Number.isFinite(v)?v:0;}
// Город человека: city18, иначе — ваш город, если он в вашей стране (как local298), иначе — главный город страны.
function city301(p){return p?.city18||(p?.country===s.country?residenceCity():(typeof cities!=='undefined'&&cities[p?.country]?.[0])||'');}
function together301(a,b){return !!a&&!!b&&a.country===b.country&&city301(a)===city301(b);}
// Доля дохода — как month credit familyMonthly17 со своими обёртками (family27 — работа или пенсия из биографии,
// family54 — ×0,65 в декрете); так же считают fixes27530 и parentCredit27563.
function ratio301(p){
 const b=p?.bio27;let r=b?(b.job?.incomeRatio??b.pension??0):p?.finance17?fin301(p.finance17.incomeRatio):fin301(p?.agency55?.job?.incomeRatio);
 try{if(b?.job&&typeof leaveValid54==='function'&&(s.family54?.leaves||[]).some(l=>l.person===p.id&&leaveValid54(l)))r*=.65;}catch(e){} // s.family54 не заводится: отрисовка ничего не пишет
 return fin301(r);
}
function share301(age,cc){
 const K=family301Cfg,C=family301Country[cc]||{care:.04,school:.04};
 let v=0;for(const [a,x] of K.age)if(age>=a)v=x;
 v+=K.room;
 if(age>=K.careFrom&&age<=K.careTo)v+=C.care;else if(age>=K.schoolFrom)v+=C.school;
 return v;
}
// Герой до 18 дома: живёт у родителей, не ушёл из дома (289), не умер.
function heroHome301(){
 if(!s||s.dead||!(s.age<18))return false;
 const h=s.housing||{};if(h.mode!=='parents')return false;
 const run=s.child289?.run;if(run&&!run.done)return false;
 return true;
}
function jailed301(p){try{return typeof custodyActive145==='function'&&!!custodyActive145(p);}catch(e){return false;}}
// Кто платит за ребёнка X (null — герой): живые родители, которые живут с ним. n — сколько их всего: партнёр
// родственника не из родни (agency55, свой кошелёк) несёт свою долю сам, родственник платит только свою.
function payers301(X){
 const ps=typeof parents17==='function'?parents17():[];
 if(!X){
  if(!heroHome301())return [];
  // 300: под опекой бабушки, в приёмной семье, в детском доме — родители за героя не платят; живёте у взрослого, который
  // не родитель (жилец записи — бабушка), — тоже; родитель в заключении (custody145) не платит.
  const care=s.family17?.care136;
  if(care&&['relative','foster','residential'].includes(care.kind))return [];
  const occ=s.housing?.occupant;
  if(occ&&!ps.some(p=>p.id===occ))return [];
  const here=ps.filter(p=>p.country===s.country&&city301(p)===residenceCity()&&!jailed301(p));
  // Платит тот, у кого вы живёте: опека родителя (care136 kind 'parent' — родитель, к которому перешли после утраты,
  // болезни, заключения второго), иначе после развода (separation132, childhood131) — жилец записи, если он родитель,
  // иначе опекун по договору; без этого — оба родителя рядом.
  const terms=s.family17?.separation132||s.family17?.childhood131;
  let carer=care?.kind==='parent'&&here.find(p=>p.id===care.caregiverId);
  if(!carer&&terms)carer=(occ&&here.find(p=>p.id===occ))||terms.caregiverId&&here.find(p=>p.id===terms.caregiverId);
  const P=carer?[carer]:here;P.n=P.length;P.all=P.slice();return P;
 }
 const ids=X.bio27?.parents;
 if(Array.isArray(ids)&&ids.includes('player'))return []; // свой ребёнок героя — расходы героя (children55, family54)
 let list=Array.isArray(ids)&&ids.length?ids.map(id=>s.people.find(p=>p.id===id)):(['Брат','Сестра'].includes(X.role)?ps:[]);
 const all=list.filter(p=>p&&p.alive&&p.id!=='player'&&(p.age??0)>=18&&together301(p,X)&&!jailed301(p));
 const P=all.filter(p=>ps.includes(p)||p.bio27);P.n=all.length;P.all=all;return P;
}
// Расходы на детей на текущем тике: {[id взрослого]: сумма в месяц в его валюте}, и разбор по семьям.
function kidsBill301(){
 const out={},homes=new Map();
 if(!s||!Array.isArray(s.people))return {pay:out,homes:[]};
 const add=(X,age,cc)=>{
  const P=payers301(X);if(!P.length)return;
  const key=P.map(p=>p.id).sort().join('|')+'/'+P.n;
  if(!homes.has(key))homes.set(key,{payers:P,all:P.all||P,n:P.n||P.length,kids:[],cc:P[0].country});
  homes.get(key).kids.push({id:X?X.id:'player',age});
 };
 if(s.age<18)add(null,s.age,s.country);
 for(const X of s.people){
  if(!X||!X.alive||X.id==='player'||!Number.isFinite(X.age)||X.age>=18)continue;
  if(!X.bio27?.parents?.length&&!['Брат','Сестра'].includes(X.role))continue;
  add(X,X.age,X.country);
 }
 const list=[];
 for(const H of homes.values()){
  const cc=H.cc,C=countries[cc];if(!C)continue;
  const cost=fin301(C.cost),wage=fin301(C.wage),n=H.kids.length,np=H.n;
  const kid=cost/12*H.kids.reduce((m,k)=>m+share301(k.age,cc),0);
  const allow=cost/12*fin301(typeof childAllowance150!=='undefined'?childAllowance150[cc]:0)*n;
  const inc=H.all.reduce((m,p)=>m+wage*ratio301(p)/12,0);
  const assist=fin301(typeof pensionTable283!=='undefined'?pensionTable283[cc]?.assist:0);
  const floor=cost/12*assist*(np+family301Cfg.assistKid*n);
  const help=Math.max(allow,floor-inc);
  const net=Math.max(0,kid-help);
  for(const p of H.payers)out[p.id]=(out[p.id]||0)+net/np;
  list.push({payers:H.payers.map(p=>p.id),kids:H.kids,cc,kid,allow,help,net,inc});
 }
 return {pay:out,homes:list};
}
function kidsCost301(p){return p?fin301(kidsBill301().pay[p.id]):0;}

// Родители героя: сумма — в finance17.obligations на время вызова (вложенный вызов на том же тике не прибавляет второй
// раз; на другом тике — пересчёт от исходного значения).
let on301=null;
function withKids301(fn,self,args){
 if(!s||s.dead||typeof parents17!=='function')return fn.apply(self,args);
 const t=s.clock?.ticks;
 if(on301&&on301.t===t)return fn.apply(self,args);
 const prev=on301,keep=[],raw=new Map();
 try{
  const pay=kidsBill301().pay;
  for(const p of parents17()){
   const a=p.finance17;if(!a)continue;
   const had=Object.prototype.hasOwnProperty.call(a,'obligations'),cur=a.obligations;
   keep.push([a,had,cur]);
   const was=prev&&prev.raw.has(a),base=was?prev.raw.get(a):fin301(cur),add=fin301(pay[p.id]);
   raw.set(a,base);
   if(add>0||was)a.obligations=base+add;
  }
 }catch(e){console.error(e);}
 on301={t,raw};
 try{return fn.apply(self,args);}
 finally{
  on301=prev;
  for(const [a,had,v] of keep){if(had)a.obligations=v;else delete a.obligations;}
 }
}
// Достаток семьи: новая работа родителя героя — зарплата × family301Class[s.background]. «Новая» — без отметки cls301:
// в первый месяц жизни с 301 (новая жизнь, старое сохранение, продолжение 274) все нынешние работы родителей
// отмечаются без изменения (cls301 = 1), дальше каждая работа без отметки получает множитель один раз.
function classK301(){return fin301(family301Class[s?.background])||1;}
function classJobs301(){
 if(!s||s.dead||typeof parents17!=='function')return;
 const st=s.family301??={v:301,since:s.clock.ticks},k=classK301();
 for(const p of parents17()){
  const j=p.bio27?.job;if(!j||typeof j!=='object'||j.cls301)continue;
  if(!st.seen||j.legacy){j.cls301=1;continue;}
  if(Number.isFinite(j.incomeRatio))j.incomeRatio*=k;
  j.cls301=k;
 }
 st.seen=1;
}
familyMonthly17=function(...args){
 let f=null,kin=null;
 try{f=ensureFamily17();if(f&&f.lastMonth!==s.clock.ticks)classJobs301();}catch(e){console.error(e);}
 try{f=ensureFamily17();}catch(e){}
 const due=!!f&&f.lastMonth!==s.clock.ticks;
 // Родня с детьми: кошелёк family27 обновляется внутри (walletTick); снимок до — чтобы списать только в месяц, когда он
 // пополнился.
 try{
  if(due){
   const pay=kidsBill301().pay,ps=parents17();kin=[];
   for(const [id,v] of Object.entries(pay)){
    const p=s.people.find(q=>q.id===id);
    if(p&&!ps.includes(p)&&p.bio27&&v>0)kin.push([p,v,p.bio27.walletTick]);
   }
  }
 }catch(e){console.error(e);kin=null;}
 const out=withKids301(B301.familyMonthly17,this,args);
 try{
  if(kin)for(const [p,v,was] of kin)if(p.bio27.walletTick===s.clock.ticks&&was!==s.clock.ticks)p.privateCash=Math.max(0,fin301(p.privateCash)-v);
 }catch(e){console.error(e);}
 return out;
};
// Деньги родителя в прогнозе (fcPar27563) и в monthlyBudget видели только зачисление месяца и долю за жильё героя.
// Но месяц берёт у родни и другое: в начале месяца (estates58 estatesMonth58 из familyBeginMonth54, до monthlyFinance) —
// содержание её жилья по доле и корм её питомцев, после доли за жильё (vehicles56 transportMonth56) — содержание её
// машины. Пока у родителя хватало денег, это не мешало; с расходами на детей он чаще доходит до нуля, и прогноз обещал
// больше, чем родитель отдаст. Те же формулы, без записи.
function preMonth301(p,cash,t){
 const z=s.estates58;let v=fin301(cash);
 if(!z||!p||(z.last??-1)>=t)return v;
 for(const a of z.assets||[]){
  if(a.type!=='property'||a.inPlayer||a.lastPay===t)continue;
  const part=fin301(a.owners?.[p.id]);if(!(part>0))continue;
  const cost=fin301(a.property?.price)*(a.property?.kind==='house'?.00065:.0004)*part;
  v=Math.max(0,v-cost*fin301(fxRate86(a.property.country,p.country)));
 }
 for(const r of z.pets||[]){
  if(r.status!=='owned'||!r.pet?.alive||r.owner!==p.id||(r.pet.months||0)+1>=r.pet.life)continue;
  const due=fin301(countries[p.country]?.cost)*fin301(petKinds[r.pet.kind]?.monthly)/12;
  if(v>=due)v-=due;
 }
 return v;
}
function postMonth301(p,cash,t){
 let v=fin301(cash);const z=s.transport56;
 if(!z||!p||z.lastMonth>=t)return v;
 for(const x of z.vehicles||[]){
  if(x.status!=='owned'||x.owner!==p.id||p.age<18&&x.gift61?.payer==='player')continue;
  const due=fin301(countries[p.country]?.cost)*(x.kind==='car'?.003:.00015);
  if(v>=due)v-=due;
 }
 return v;
}
if(B301.household27514)household27514=function(...args){
 let p=null,keep=null,st=null,had=false;const t=s?.clock?.ticks;
 try{
  const f=s?.family17,deal=f&&f.lastMonth!==t&&typeof parentLiving17==='function'?parentLiving17():null;
  p=deal?living(deal.parentId):null;
  if(p&&!parents17().includes(p))p=null;
  if(p){
   st=typeof fcPar27563!=='undefined'?fcPar27563:null;
   if(st&&st.p===p&&Object.prototype.hasOwnProperty.call(st.cash,t)){
    st.pre301??={};
    if(!st.pre301[t]){st.pre301[t]=1;st.cash[t]=preMonth301(p,st.cash[t],t);}
    had=Object.prototype.hasOwnProperty.call(st.cash,t+1);
    p=null;
   }else{st=null;keep=p.privateCash;p.privateCash=preMonth301(p,keep,t);}
  }
 }catch(e){console.error(e);p=null;st=null;}
 let out;
 try{out=withKids301(B301.household27514,this,args);}
 finally{if(p&&keep!=null)p.privateCash=keep;}
 try{if(st&&!had&&Object.prototype.hasOwnProperty.call(st.cash,t+1))st.cash[t+1]=postMonth301(st.p,st.cash[t+1],t);}catch(e){console.error(e);}
 return out;
};
if(B301.supportParents68)supportParents68=function(...args){return withKids301(B301.supportParents68,this,args);};
educationSupport17=function(...args){return withKids301(B301.educationSupport17,this,args);};
if(B301.supportOdds2733)supportOdds2733=function(...args){return withKids301(B301.supportOdds2733,this,args);};
const B301b={autonomousMonth,transformLife274:typeof transformLife274==='function'?transformLife274:null};
autonomousMonth=function(...args){
 const out=B301b.autonomousMonth.apply(this,args);
 try{classJobs301();}catch(e){console.error(e);}
 return out;
};
// Продолжение 274: работы родителей нового героя — уже их работы, множитель достатка к ним не прикладывается.
if(B301b.transformLife274)transformLife274=function(F,...rest){
 const out=B301b.transformLife274.call(this,F,...rest);
 try{if(F&&F===s){delete s.family301;classJobs301();}}catch(e){console.error(e);}
 return out;
};
// «Деньги семьи»: сколько у родителей уходит на детей дома — строкой в тексте окна (только чтение kidsBill301).
function kidsLine301(){
 try{
  const pay=kidsBill301().pay,parts=[];
  for(const p of (typeof parents17==='function'?parents17():[])){
   const v=fin301(pay[p.id])*fin301(fxRate86(p.country));if(!(v>=1))continue;
   const role=typeof kinLabel2757==='function'?kinLabel2757(p):'';
   parts.push((role?role+' — ':'')+p.name+' — '+money(v)+'/мес');
  }
  return parts.length?'На детей дома уходит: '+parts.join(', ')+'.':'';
 }catch(e){return '';}
}
const B301c={familyFinance17};
familyFinance17=function(...args){
 const line=kidsLine301();
 if(!line)return B301c.familyFinance17.apply(this,args);
 const old=show;
 show=function(title,text,...rest){show=old;return old.call(this,title,(text?text+'\n':'')+line,...rest);};
 try{return B301c.familyFinance17.apply(this,args);}finally{show=old;}
};

// Оплата учёбы по плану (family231: educationPlanOdds231 — и шанс в окне программы, и бросок requestEducationPlan231)
// читает finance17.obligations — те же расходы на детей.
const B301d={educationPlanOdds231:typeof educationPlanOdds231==='function'?educationPlanOdds231:null,requestEducationPlan231:typeof requestEducationPlan231==='function'?requestEducationPlan231:null,monthlyBudget,lines27514:typeof lines27514==='function'?lines27514:null,forecast27514:typeof forecast27514==='function'?forecast27514:null};
if(B301d.educationPlanOdds231)educationPlanOdds231=function(...args){return withKids301(B301d.educationPlanOdds231,this,args);};
if(B301d.requestEducationPlan231)requestEducationPlan231=function(...args){return withKids301(B301d.requestEducationPlan231,this,args);};

// Помощь родителей на жизнь (students68): payLiving68 платит в месяц T+1 — после зачисления родителям (familyMonthly17,
// с расходами на детей) и трат родни в начале месяца; monthlyBudget считал её на T по деньгам до зачисления, а прогноз
// (lines27514) не видел вовсе. livingPay301 — то же, что payLiving68, без записи: деньги родителей на время вызова —
// после месяца (preMonth301 → parentCredit27563 с расходами на детей), сумма и доли — по договорённости.
// cash — деньги родителей к началу месяца {id: сумма} (прогноз переносит их из месяца в месяц), иначе — нынешние.
function livingPay301(cash){
 const plan=s?.students68?.support;
 if(!plan||plan.status!=='active'||typeof youngSupport68!=='function'||!youngSupport68()||typeof livingQuote68!=='function')return null;
 const t=s.clock.ticks,ps=typeof parents17==='function'?parents17():[],keep=ps.map(p=>[p,p.privateCash]);
 const ran=(s.family17?.lastMonth??-1)>=t;
 try{
  return withKids301(()=>{
   for(const p of ps){
    const c0=cash&&Object.prototype.hasOwnProperty.call(cash,p.id)?cash[p.id]:p.privateCash;
    p.privateCash=ran?c0:(typeof parentCredit27563==='function'?parentCredit27563(p,preMonth301(p,c0,t)):c0);
   }
   const q=livingQuote68(),ratio=fin301(fxRate86(plan.country)),amount=Math.min(fin301(q.amount),fin301(plan.cap)*ratio);
   let left=amount;const parts={},after={};
   for(const {p,monthly} of q.parents.filter(x=>plan.parents.includes(x.p.id))){const n=Math.min(left,fin301(monthly));if(n>0){parts[p.id]=n;left-=n;}}
   for(const p of ps)after[p.id]=Math.max(0,p.privateCash-(parts[p.id]||0)*fin301(fxRate86(s.country,p.country)));
   return {paid:amount-left,parts,after};
  },this,[]);
 }finally{for(const [p,v] of keep)p.privateCash=v;}
}
let fcLiv301=null;
if(B301d.forecast27514)forecast27514=function(...args){
 const keep=fcLiv301;
 try{fcLiv301=s?.students68?.support?.status==='active'&&s.housing?.mode!=='parents'?{cash:{[s.clock.ticks+1]:Object.fromEntries(parents17().map(p=>[p.id,p.privateCash]))}}:null;}catch(e){fcLiv301=null;}
 try{return B301d.forecast27514.apply(this,args);}finally{fcLiv301=keep;}
};
if(B301d.lines27514)lines27514=function(...args){
 const L=B301d.lines27514.apply(this,args);
 try{
  if(L&&!L.minor&&Array.isArray(L.inc)&&s.housing?.mode!=='parents'){
   const t=s.clock.ticks,st=fcLiv301,cash=st&&st.cash[t]?st.cash[t]:null,r=livingPay301(cash);
   if(st&&cash&&r&&!st.cash[t+1]){
    const nx={};for(const p of parents17())nx[p.id]=postMonth301(p,r.after[p.id]??p.privateCash,t);
    st.cash[t+1]=nx;
   }
   if(r&&r.paid>=.5)L.inc.push({id:'living68',label:'Помощь родителей',v:r.paid,note:'договорённость о помощи на жизнь'});
  }
 }catch(e){console.error(e);}
 return L;
};
monthlyBudget=function(...args){
 const b=B301d.monthlyBudget.apply(this,args);
 try{
  if(b&&Number.isFinite(b.familyLiving68)&&s.housing?.mode!=='parents'&&typeof at27514==='function'){
   const r=at27514(1,()=>livingPay301(null)),v=r?fin301(r.paid):0,d=v-b.familyLiving68;
   if(Math.abs(d)>.004){b.familyLiving68=v;b.income+=d;if(Number.isFinite(b.free))b.free+=d;b.living301=d;}
  }
 }catch(e){console.error(e);}
 return b;
};
