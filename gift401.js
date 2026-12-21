'use strict';
// 401 «Что подарить» (решение владелицы 20.12): вместо безликого «Подарок · N» в окнах дня рождения своего ребёнка
// (361: «Только подарок», «Отправить подарок») и близкого (361: «Подарок») — выбор, что подарить:
//  • по увлечению (интересы ребёнка child55, увлечения человека agency55, любимое 292 — если вы его знаете);
//  • нужная вещь; • впечатление (поход, мастер-класс, концерт; не рядом — сертификат); • деньги (в кошелёк человека).
// У каждого — своя цена (доля годовых расходов страны, как в 361); число на кнопке = ровно то, что спишет spend231.
// Реакция — по попаданию в желание (`want401`: у ребёнка — возраст, увлечения, чего хочет на праздник wish361, черты;
// у близкого — увлечения, возраст, любимое, черты, страна): запись, тепло, доверие, настроение. Знаете, чего хочет
// (у ребёнка — как в 361 known361, у близкого — доверие от gift401Cfg.know), — окно подсказывает.
// Память подаренного по человеку (`s.gift401.g`): та же вещь — на ступень меньше радости, тот же вид, что в прошлый
// раз, — тепла меньше. Праздники 361 (дома, кафе, поездка…) — как были: подарок входит в их цену.
// Решение героя 382 (D382.dec) окна не открывает: выбирает сам — желанное, если знает и хватает денег, иначе дешёвое.
// Отрисовка и окна не пишут; случайные числа игры не тратятся (h2752; rel — под calm282). Состояние заводит только
// кнопка. Под navigator.webdriver без window.__gift401On всё выключено. Продолжение 274 состояние снимает.
const G401={
 kidOpts361:typeof kidOpts361==='function'?kidOpts361:null,
 kidPick361:typeof kidPick361==='function'?kidPick361:null,
 closeMenu361:typeof closeMenu361==='function'?closeMenu361:null,
 closePick361:typeof closePick361==='function'?closePick361:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null
};
function on401(){try{return (!(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__gift401On)&&typeof gift401Cfg==='object'&&typeof T361==='object';}catch(e){return false;}}
function fin401(v,d=0){const n=Number(v);return Number.isFinite(n)?n:d;}
function t401(){return s?.clock?.ticks??0;}
function h401(k){return typeof h2752==='function'?h2752('401|'+k):.5;}
function cap401(x){x=String(x??'');return x?x[0].toUpperCase()+x.slice(1):x;}
function rd401(){return s?.gift401||null;}
function st401(){const z=s.gift401??={v:401,g:{},lt:{}};z.g??={};z.lt??={};return z;}
function hist401(p){return (rd401()?.g?.[p?.id])||[];}
function dec401(){try{return typeof D382!=='undefined'&&!!D382.dec;}catch(e){return false;}}
function nm401(x){return typeof gN361==='function'?gN361(x):String(x??'').split('/')[0];}
function ac401(x){return typeof gA361==='function'?gA361(x):String(x??'').split('/').pop();}

// Кто, в каком возрасте, где: e — пункт 361 ({key, p, k?, y}); m — 'kid' | 'close'.
function band401(e,m){return m==='close'?'adult':e.k<3?'baby':e.k>=13?'teen':'kid';}
function find401(c){
 try{return (c.m==='kid'?kidNow361():closeNow361()).find(x=>x.key===c.key)||null;}catch(e){return null;}
}
function far401(e,c){return c.m==='kid'?c.how==='parcel':(typeof closeFar361==='function'?closeFar361(e.p):false);}
// Увлечения человека — ключи таблиц подарков (только чтение: agency55 и child55 не заводятся).
function interests401(p,band){
 const tab=gift401Items[band==='adult'?'adult':band==='teen'?'teen':'kid'].hobby,out=[];
 if(band==='adult'){for(const h of (Array.isArray(p?.agency55?.interests)?p.agency55.interests:[]))if(tab[h]&&!out.includes(h))out.push(h);}
 else for(const t of (Array.isArray(p?.child55?.interests)?p.child55.interests:[])){
  const h=typeof clubsCatalog19!=='undefined'?(clubsCatalog19[t]?.hobby||t):t;
  if(tab&&tab[h]&&!out.includes(h))out.push(h);
 }
 return out;
}
function hobbyName401(h){
 try{const x=typeof hobbies==='object'?hobbies[h]?.[0]:null;if(x)return x;}catch(e){}
 try{for(const c of Object.values(clubsCatalog19||{}))if(c.hobby===h)return c.name;}catch(e){}
 return h;
}
// Знаете, чего человек хочет: ребёнок — как в 361 (возраст, доверие, спросили), близкий — по доверию.
function known401(e,m){
 if(m==='kid')return typeof known361==='function'?known361(e):fin401(e.p?.inner?.trust)>=50;
 return fin401(e.p?.inner?.trust)>=gift401Cfg.know;
}
// Любимое 292 — только если вы его знаете (как в карточке: доверие от 50).
function fav401(p){
 const out={};
 try{
  if(!(fin401(p?.age)>=12)||fin401(p?.inner?.trust)<50||typeof personFav292!=='function')return out;
  const f=personFav292(p);
  if(f?.artist&&typeof favShort292==='function')out.artist=favShort292('artists',f.artist.id)||'';
  if(f?.book&&typeof favShort292==='function')out.book=favShort292('books',f.book.id)||'';
 }catch(e){}
 return out;
}
function pickItem401(list,key,p){
 list=(list||[]).filter(Boolean);if(!list.length)return '';
 const was=new Set(hist401(p).map(x=>x.i));
 const fresh=list.filter(x=>!was.has(fill361(x,p)));
 const L=fresh.length?fresh:list;
 return L[Math.floor(h401(key)*L.length)%L.length];
}
// Что можно подарить: {kind: {item — «им./вин.», gen — не по увлечению}}. Чистая функция.
function items401(e,m,far){
 const p=e.p,b=band401(e,m),I=gift401Items,y=e.y,out={},K=(kind)=>'it|'+p.id+'|'+y+'|'+kind;
 const F=fav401(p),hs=interests401(p,b),h=hs.length?hs[Math.floor(h401('h|'+p.id+'|'+y)*hs.length)%hs.length]:null;
 const put=(kind,raw,gen,v={})=>{if(raw)out[kind]={item:fill361(raw,p,v),gen:!!gen};};
 if(b==='baby'){put('hobby',pickItem401(I.baby.hobby,K('hobby'),p));put('practical',pickItem401(I.baby.practical,K('practical'),p));return out;}
 if(b==='adult'){
  const A=I.adult;
  if(h)put('hobby',A.hobby[h]);else if(F.book)put('hobby',A.book,false,{F:F.book});else put('hobby',pickItem401(A.hobbyGen,K('hobby'),p),true);
  put('practical',pickItem401(fin401(p.age)>=gift401Cfg.want.old?A.practicalOld:A.practical,K('practical'),p));
  if(far)put('exp',pickItem401(I.far.expAdult,K('exp'),p));
  else if(F.artist)put('exp',A.concert,false,{F:F.artist});
  else if(h&&A.exp[h])put('exp',A.exp[h]);else put('exp',pickItem401(A.expGen,K('exp'),p));
  put('money',far?I.far.money:A.money);
  return out;
 }
 const B=I[b];
 if(h)put('hobby',B.hobby[h]);else put('hobby',pickItem401(B.hobbyGen,K('hobby'),p),true);
 put('practical',pickItem401(B.practical,K('practical'),p));
 if(far)put('exp',pickItem401(I.far.expKid,K('exp'),p));
 else if(b==='teen'&&F.artist)put('exp',B.concert,false,{F:F.artist});
 else if(h&&B.exp[h])put('exp',B.exp[h]);else put('exp',pickItem401(B.expGen,K('exp'),p));
 /* 14+ дома — деньги в окне 361 уже есть («Деньги на праздник») */
 if(fin401(e.k)>=gift401Cfg.moneyAge&&(far||fin401(e.k)<gift401Cfg.moneyHomeTo))put('money',far?I.far.money:B.money);
 return out;
}
function price401(kind,e,m){
 const P=gift401Cfg.price,b=band401(e,m);
 const sh=b==='baby'?P.baby[kind]:m==='close'?P.close[kind]:fin401(P.kid[kind])*(b==='teen'?P.teen:1);
 return sh?nice361(cost361()*sh):0;
}
// Чего человек хочет получить: вид подарка (h2752 по человеку и году). У малыша — null (радует всё).
function want401(e,m,avail){
 const W=gift401Cfg.want,p=e.p,b=band401(e,m);
 if(b==='baby')return null;
 let w=null;
 if(b==='adult')w={...W.adult};else for(const [a,x] of W.kid)if(e.k>=a)w={...x};
 if(!w)return null;
 const mul=(k,x)=>{if(w[k])w[k]*=x;};
 const Tr=typeof bday361Traits==='object'?bday361Traits:{};
 const hs=interests401(p,b);
 mul('hobby',hs.length?W.interest:W.noInterest);
 if(hasT361(p,Tr.money)){mul('money',W.traitMoney);mul('practical',1.2);}
 if(hasT361(p,Tr.trip)||hasT361(p,Tr.fun))mul('exp',W.traitExp);
 if(hasT361(p,Tr.quiet))mul('hobby',W.traitQuiet);
 if(b==='adult'){
  const a=fin401(p.age);
  if(a>=W.old){mul('practical',W.oldPractical);mul('exp',W.oldExp);}
  if(a<W.young)mul('exp',W.youngExp);
  if(fav401(p).artist)mul('exp',W.favExp);
  const C=typeof bday361Country==='object'?(bday361Country[p.country||s.country]||bday361Def):null;
  if(C)mul('money',.5+fin401(C.m,.35)*2);
 }else{
  let ws=null;try{ws=typeof wish361==='function'?wish361(p,e.k,e.y):null;}catch(err){ws=null;}
  if(ws==='gift')mul('hobby',W.wishGift);
  if(['home','out','trip'].includes(ws))mul('exp',W.wishOut);
  if(ws==='money')mul('money',W.wishMoney);
 }
 const list=Object.entries(w).filter(([k,v])=>v>0&&(!avail||avail[k])),sum=list.reduce((n,[,v])=>n+v,0);
 if(!list.length)return null;
 let r=h401('want|'+p.id+'|'+e.y)*sum;
 for(const [k,v] of list){if(r<v)return k;r-=v;}
 return list[list.length-1][0];
}
function level401(kind,want,gen){
 if(!want)return 'match';
 if(kind===want)return gen?'near':'match';
 return (gift401Cfg.near[kind]||[]).includes(want)?'near':'meh';
}
// Повтор: та же вещь (год), тот же вид, что в прошлый раз.
function rep401(p,kind,item){
 const H=hist401(p),it=H.slice().reverse().find(x=>x.i===item),last=H[H.length-1];
 return {item:it?it.y:null,kind:!!(last&&last.k===kind&&t401()-fin401(last.t)<=gift401Cfg.repKindMonths)};
}
function down401(lv){return lv==='match'?'near':'meh';}
function cash401(m){return m==='kid'&&typeof money361==='function'?money361():fin401(s.cash);}
function kindWord401(kind,b,gen){
 const K=gift401T.kind;
 if(b==='baby')return kind==='hobby'?K.hobbyBaby:K.practicalBaby;
 if(kind==='hobby'&&gen)return b==='adult'?K.hobbyAdultGen:K.hobbyGen;
 return K[kind];
}
// Варианты окна: [{kind, item, gen, v, why, label, hint}]. Чистая функция.
function opts401(e,m,far){
 const p=e.p,b=band401(e,m),its=items401(e,m,far),money0=cash401(m),known=known401(e,m),want=want401(e,m,its),out=[];
 for(const kind of gift401Cfg.kinds){
  const x=its[kind];if(!x)continue;
  const v=price401(kind,e,m);if(!(v>0))continue;
  const why=money0<v?fill361(gift401T.ui.short,p,{S:money(v-money0)}):'';
  const R=b==='baby'?{item:null,kind:false}:rep401(p,kind,x.item);
  const hint=[kindWord401(kind,b,x.gen)];
  if(known&&want===kind&&!x.gen)hint.push(fill361(gift401T.hint.want,p));
  if(R.item!=null)hint.push(fill361(gift401T.hint.repItem,p,{Z:String(R.item)}));
  else if(R.kind)hint.push(fill361(gift401T.hint.repKind,p,{K:kindWord401(kind,b,x.gen)}));
  out.push({kind,item:x.item,gen:x.gen,v,why,want:want===kind,label:cap401(nm401(x.item))+' · '+money(v),hint:why||hint.join(' · ')});
 }
 return out;
}
function minPrice401(e,m,far){const L=opts401(e,m,far).map(o=>o.v).filter(v=>v>0);return L.length?Math.min(...L):0;}

// ======================= Окно «Что подарить» =======================
function giftMenu401(c){
 const e=find401(c);if(!e)return;
 const U=gift401T.ui,p=e.p,b=band401(e,c.m),far=far401(e,c),list=opts401(e,c.m,far),known=known401(e,c.m),its=items401(e,c.m,far),want=want401(e,c.m,its);
 const rows=[];
 if(c.m==='kid')rows.push({label:U.rowAge,value:yrs361(e.k)});
 else{try{const R=typeof kinLabel2757==='function'?kinLabel2757(p):p.role;if(R)rows.push({label:U.rowWho,value:R});}catch(err){}}
 if(far)rows.push({label:U.rowFar,value:U.far});
 const hs=interests401(p,b);if(hs.length)rows.push({label:U.rowHobby,value:hs.map(hobbyName401).join(', ')});
 let home=false;try{home=c.m==='kid'&&where361(p).w==='home'&&e.k>=4;}catch(err){home=false;}
 if(b!=='baby')rows.push({label:U.rowWant,value:known&&want?gift401T.want[want]:home?U.rowWantNoKid:U.rowWantNo});
 const last=hist401(p).slice(-1)[0];if(last)rows.push({label:U.rowLast,value:fill361(U.last,p,{Y:cap401(nm401(last.i)),Z:String(last.y)})});
 const shown=list.map(o=>({label:o.label,hint:o.hint,disabled:!!o.why,why:o.why||undefined,noTry351:true,fn:()=>giftPick401(c,o.kind)}));
 const back={label:U.back,noTry351:true,fn:()=>c.m==='kid'?kidMenu361(c.key):closeMenu361(c.key)};
 const ok=list.filter(o=>!o.why),wo=known?ok.find(o=>o.want&&!o.gen):null;
 const main=[wo,...ok.filter(o=>o!==wo)].filter(Boolean).slice(0,2).map(o=>o.label);
 const text=(c.m==='kid'?fill361(U.textKid,p,{A:yrs361(e.k)}):fill361(U.text,p))+(far?' '+fill361(U.textFar,p):'');
 const spec={kind:'gift401',area:'Семья',build:()=>({rows,need:[],more:[],main,foot:[...shown.map(o=>o.label).filter(l=>!main.includes(l)),U.back]})};
 return card361(spec,()=>show(fill361(U.win,p),text,[...shown,back]));
}
// Подарок выбран: деньги — сразу (spend231), реакция — по попаданию, запись, память.
function giftPick401(c,kind){
 const e=find401(c);if(!e)return false;
 const p=e.p,b=band401(e,c.m),far=far401(e,c),o=opts401(e,c.m,far).find(x=>x.kind===kind);
 if(!o||o.why||!(cash401(c.m)>=o.v))return false;
 if(!spend231(o.v,c.m==='kid'?'Подарок на день рождения':'Подарок'))return false;
 const t=t401(),z=st401(),C=gift401Cfg,T=gift401T,y=fin401(e.y,s.year);
 if(kind==='money')p.privateCash=fin401(p.privateCash)+o.v*(p.country&&p.country!==s.country&&typeof fxRate86==='function'?fin401(fxRate86(s.country,p.country),1):1);
 const its=items401(e,c.m,far),want=want401(e,c.m,its);
 const R=b==='baby'?{item:null,kind:false}:rep401(p,kind,o.item);
 const lv0=b==='baby'?'match':level401(kind,want,o.gen),lv=R.item!=null?down401(lv0):lv0;
 const A=C.aff[c.m==='kid'?'kid':'close'],aff=Math.max(0,fin401(A[lv])-(R.kind&&R.item==null?C.aff.repKind:0));
 rel361(p,{affection:aff,trust:lv==='match'&&(c.m==='close'||e.k>=6)?1:0});
 mood361(fin401(C.mood[lv]));
 mem361(p,fill361(c.m==='kid'?T.mem:T.memClose,p,{Y:nm401(o.item)}));
 const H=(z.g[p.id]??=[]);H.push({k:kind,i:o.item,t,y:fin401(cal361(t).year,y),lv});if(H.length>C.keep)H.splice(0,H.length-C.keep);
 // Запись. Текст — по попаданию до повтора: повтор той же вещи только дописывается (иначе «хотелось» — ровно подаренное).
 const W=want?(T.wantG||T.want)[want]:'',v={X:ac401(o.item),Y:nm401(o.item),W,Z:String(R.item??'')};
 let list=b==='baby'?(far&&T.babyFar?T.babyFar:T.baby):c.m==='kid'?(far?T.kidFar:T.kid)[lv0]:(far?T.closeFar:T.close)[lv0];
 const key=(c.m==='kid'?'k|':'c|')+c.key,txt=pick361(list,'401|t|'+key,z.lt[p.id]);
 let body=fill361(txt,p,{A:yrs361(e.k),...v});
 if(b!=='baby'){
  if(R.item!=null)body+=fill361(pick361(T.repItem,'401|ri|'+key),p,v);
  else if(R.kind)body+=fill361(pick361(T.repKind,'401|rk|'+key),p,v);
 }
 z.lt[p.id]=txt;
 trim401(z);
 const z361=st361();
 if(c.m==='kid'){
  let w361='home';try{w361=where361(p).w;}catch(err){}
  z361.kd[c.key]={how:c.how,t,k:e.k,y:e.y,amt:o.v,w:w361,done:t,g401:{k:kind,i:o.item,lv}};trim361(z361.kd);
  rec401(fill361(T361.kid.title,p,{A:yrs361(e.k)}),body);
 }else{
  z361.cd[c.key]={how:'gift',t,amt:o.v,g401:{k:kind,i:o.item,lv}};z361.gv[p.id]=t;trim361(z361.cd);trim361(z361.gv);
  rec401(fill361(T361.close.giftTitle,p),body);
 }
 try{save();}catch(err){}
 try{render();}catch(err){}
 return true;
}
// Память: людей — не больше keepPeople (уходят те, кому дарили давнее всех), последний текст — только у них.
function trim401(z){
 const C=gift401Cfg,ids=Object.keys(z.g),last=id=>{const H=z.g[id];return H&&H.length?fin401(H[H.length-1].t):-1e9;};
 if(ids.length>C.keepPeople)for(const id of ids.slice().sort((a,b)=>last(a)-last(b)).slice(0,ids.length-C.keepPeople))delete z.g[id];
 for(const id of Object.keys(z.lt))if(!z.g[id])delete z.lt[id];
}
// Запись о подарке — ответ режиссёра 277 (источник gift401a в director277-data.js): реакция не теряется в лимите зарисовок.
function rec401(title,text){
 const tok='gift401a',on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push(tok);
 try{log(title,text,'Семья',true);}catch(e){console.error(e);}
 finally{if(on){const i=ctx277.lastIndexOf(tok);if(i>=0)ctx277.splice(i,1);}}
}
// Решение героя 382: по карману — тем же правилом, что 382 проверил подпись «от N» (праздник своего ребёнка на «немного»
// — modest382, иначе afford382 по уровню самостоятельности).
function ok382_401(c,v){
 try{
  const cost={one:v,month:0},lv=typeof lv382==='function'?lv382():'some';
  if(c.m==='kid'&&lv!=='much'&&typeof modest382==='function')return modest382(cost,false);
  if(typeof afford382==='function')return afford382(cost,lv);
 }catch(e){}
 return true;
}
// Без окна: желанное — если знает и оно по карману; не знает — вещь по увлечению (не запасная), если по карману;
// иначе самое дешёвое из доступного.
function auto401(c){
 const e=find401(c);if(!e)return false;
 const list=opts401(e,c.m,far401(e,c)).filter(o=>!o.why);if(!list.length)return false;
 const fit=list.filter(o=>ok382_401(c,o.v)),known=known401(e,c.m);
 const o=(known?fit.find(x=>x.want&&!x.gen):fit.find(x=>x.kind==='hobby'&&!x.gen))||list.slice().sort((a,b)=>a.v-b.v)[0];
 return giftPick401(c,o.kind);
}
function open401(c){return dec401()?auto401(c):(giftMenu401(c),true);}

// ======================= Обёртки окон 361 =======================
if(G401.kidOpts361)kidOpts361=function(e,...a){
 const out=G401.kidOpts361.call(this,e,...a);
 try{
  if(!on401()||!Array.isArray(out))return out;
  for(const o of out){
   if(o.how!=='gift'&&o.how!=='parcel')continue;
   const v=minPrice401(e,'kid',o.how==='parcel');if(!(v>0))continue;
   const m0=cash401('kid'),why=m0<v?fill361(gift401T.ui.short,e.p,{S:money(v-m0)}):'';
   o.v=v;o.why=why;o.label=fill361(o.how==='gift'?gift401T.ui.kidGift:gift401T.ui.kidParcel,e.p,{S:money(v)});o.hint=why||gift401T.ui.pickHint;
  }
 }catch(err){console.error(err);}
 return out;
};
if(G401.kidPick361)kidPick361=function(key,how,...a){
 if(on401()&&(how==='gift'||how==='parcel')&&String(key).startsWith('k|'))return open401({m:'kid',key,how});
 return G401.kidPick361.call(this,key,how,...a);
};
if(G401.closePick361)closePick361=function(key,how,...a){
 if(on401()&&how==='gift'&&String(key).startsWith('c|'))return open401({m:'close',key,how});
 return G401.closePick361.call(this,key,how,...a);
};
// Окно дня рождения близкого: кнопка «Подарок · N» — «Подарок · от N», ведёт в выбор (подмена show на один вызов).
if(G401.closeMenu361)closeMenu361=function(key,...a){
 if(!on401())return G401.closeMenu361.call(this,key,...a);
 let e=null;try{e=closeNow361().find(x=>x.key===key);}catch(err){e=null;}
 if(!e)return G401.closeMenu361.call(this,key,...a);
 const old=fill361(T361.close.gift,e.p,{S:money(nice361(cost361()*bday361Cfg.close.gift))});
 const v=minPrice401(e,'close',far401(e,{m:'close'})),m0=cash401('close'),why=m0<v?fill361(gift401T.ui.short,e.p,{S:money(v-m0)}):'';
 const L=fill361(gift401T.ui.close,e.p,{S:money(v)});
 const sh=show;
 show=function(title,text,opts,...r){
  show=sh;
  try{
   if(v>0&&Array.isArray(opts))for(const o of opts)if(o&&o.label===old){o.label=L;o.hint=why||gift401T.ui.pickHint;o.disabled=!!why;o.why=why||undefined;}
   if(v>0&&typeof nextCard273!=='undefined'&&nextCard273&&typeof nextCard273.build==='function'){
    const b0=nextCard273.build;
    nextCard273.build=function(...x){const R=b0.apply(this,x);if(R){for(const f of ['main','foot'])if(Array.isArray(R[f]))R[f]=R[f].map(l=>l===old?L:l);}return R;};
   }
  }catch(err){console.error(err);}
  return sh.call(this,title,text,opts,...r);
 };
 try{return G401.closeMenu361.call(this,key,...a);}finally{show=sh;}
};
// Наследник 274: решения по зерну жизни — свои; подаренное прежним героем не переходит.
try{if(typeof heroKeys27568!=='undefined'&&Array.isArray(heroKeys27568)&&!heroKeys27568.includes('2752|401|'))heroKeys27568.push('2752|401|');}catch(e){}
if(G401.transformLife274)transformLife274=function(F,O,...rest){
 const out=G401.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O&&F.gift401)delete F.gift401;}catch(e){console.error(e);}
 return out;
};
