/* 576 «Повторы и тишина» (числа и тексты — fixes576-data.js; разбор и замер — CHANGES-576.txt). По прогону 50 жизней 568:
   1. Записи, которые приходят чаще смысла, — тише: класс «рутина» режиссёра 277 (обёртка recordClass277; в «Историю» не идут):
      «Отпуск согласован» всегда (о поездке пишут отъезд и возвращение), «Вложения», «Дочитали в дороге» — не чаще раза в год,
      «Грипп» — раз в два года (по записям s.log: год и месяц). Деньги, состояние, окна — как были.
   2. Записи с одним текстом из жизни в жизнь — 8 вариантов к прежнему (как 514: внешняя обёртка log; запись проходит весь прежний
      путь, потом прежняя часть текста заменяется вариантом; факты — из прежнего текста; копия timeline88 — тем же текстом).
      Выбор — h2752 (ключ, заголовок, тик), подряд не тот же (s.fix576.l).
   3. 527 «Чей это праздник»: окна взрослым — раз в 3–6 лет (геттер cfg532.fest.gap; 532 ставила 2–4). 532 не помогла потому,
      что повторялось не окно, а ответ «В этом году пропустить»: его выбирают пассивный игрок и решающий герой, а текст был один.
   4. 477 «Остались ещё на день» — дописка к записи о поездке, мимо log: геттер T477.sc.stay.r.stay отдаёт вариант.
   Под navigator.webdriver — только с window.__fix576On (без флага s побайтово как без файлов). Math.random не тратится. */
const B576={log:log,rc:typeof recordClass277==='function'?recordClass277:null};
function on576(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__fix576On;}catch(e){return false;}}
function ym576(e){return (+e?.year||0)*12+(+e?.month||0);}
// Была ли запись того же семейства в «Истории» меньше months месяцев назад.
function recent576(re,months,same){
 const L=s?.log;if(!Array.isArray(L)||!s.clock)return false;
 const now=(+s.year||0)*12+(+s.clock.month||0);
 for(const e of L){
  if(e?.month==null)continue;
  const d=now-ym576(e);
  if(d>=months)break;
  if(d>=0&&(same!=null?String(e.title||'')===same:re.test(String(e.title||''))))return true;
 }
 return false;
}
function quiet576(title){
 if(!on576()||!s)return null;
 const t=String(title??'');
 for(const q of cfg576.quiet){
  if(!q.title.test(t))continue;
  if(q.always||recent576(q.title,q.months,q.same?t:null))return q.key;
 }
 return null;
}
if(B576.rc)recordClass277=function(title,...a){
 try{if(quiet576(title))return 'routine';}catch(e){console.error(e);}
 return B576.rc.call(this,title,...a);
};

// ---------- 2. Варианты текста ----------
const g576=w=>/а$/.test(String(w||''))?'f':'m';
// [ключ, заголовок, прежний текст (часть), значения из совпадения]
const R576=[
 ['skip527',/^Чей это праздник · /,/^В этом году вы не поехали на праздник\. Родители не обиделись вслух\./,()=>({})],
 ['skipHi527',/^Чей это праздник · /,/^В этом году вы пропустили праздник — и весь вечер было чувство, что чего-то не хватает\./,()=>({})],
 ['skipDead527',/^Чей это праздник · /,/^В этом году вы праздник пропустили\. Отмечать его было не с кем — раньше на него звали родители\./,()=>({})],
 ['none527',/ · вдали от дома$/,/^Сегодня (.+?)\. В этом году вы его не отмечали — просто обычный день\./,m=>({H:m[1]})],
 ['own527',/ · вдали от дома$/,/^Сегодня (.+?)\. Дома на столе — (.+?), как сумели приготовить; отметили тихо, по-своему\./,m=>({H:m[1],D:m[2]})],
 ['flu',/^Грипп$/,/^Свалил грипп: неделя с температурой, всё валится из рук\./,()=>({})],
 ['fluKid',/^Грипп · /,/^(.+?) (заболел|заболела) гриппом: неделя с температурой, школу пришлось пропустить\./,m=>({N:m[1],g:g576(m[2])})],
 ['elderFar',/: нужна помощь в быту$/,/^(.+?)\. Живёт далеко от вас: приезжать каждую неделю не получится\. Можно оплатить помощника или договориться с кем-то рядом\./,m=>({L:m[1]})],
 ['elderNear',/: нужна помощь в быту$/,/^(.+?)\. Живёт рядом с вами: можно помогать (самой|самому), оплатить помощника или договориться с родными\./,m=>({L:m[1],S:m[2]})],
 ['born',/ дома$/,/^Начались дни с новым человеком: сон, кормления и совершенно другой распорядок\./,()=>({})],
 ['try',/^Началась попытка$/,/^(Зачатие|ЭКО): шанс (.+?), ответ после (\d+) мес\. /,m=>({W:m[1],P:m[2],M:m[3]})],
 ['revive521',/^Снова потянуло · /,/^(.+?) (вспомнил|вспомнила), как вы когда-то этим занимались, — и вам снова захотелось\./,m=>({N:m[1],g:g576(m[2])})],
 ['revive521',/^Снова потянуло · /,/^(.+?) (заговорил|заговорила) о вашем старом увлечении\. Вечером вы достали вещи, которые давно лежали без дела\./,m=>({N:m[1],g:g576(m[2])})],
 ['refuse',/^От наследства отказались$/,/^Доля передана другим наследникам или общественному фонду\. Новых личных долгов нет\./,()=>({})],
 ['childHelp',/^Помощь ребёнку организована$/,/^(.+?): вы выделили время на уход\. Прогресс обычных занятий ребёнка на паузе\./,m=>({N:m[1]})],
 ['cant461',/^Не смогли · /,/^(.+?) (просил|просила) о помощи, а вы не смогли\. (?:Он|Она) (?:ответил|ответила) «ничего страшного» — и (?:замолчал|замолчала) на какое-то время\./,m=>({N:m[1],g:g576(m[2])})],
 ['build507',/^Стройку закончили$/,/^Под окнами наконец тихо: стройку закончили, технику увезли\./,()=>({})]
];
// Разметка: <м|ж> — по полу человека записи (o.g), [м|ж] — по полу героя.
function fill576(t,o){
 return String(t)
  .replace(/<([^|<>]*)\|([^|<>]*)>/g,(a,m,f)=>o.g==='f'?f:m)
  .replace(/\[([^|\[\]]*)\|([^|\[\]]*)\]/g,(a,m,f)=>s?.gender==='f'?f:m)
  .replace(/\{([A-Za-z])\}/g,(a,k)=>o[k]==null?a:String(o[k]));
}
function pick576(key,title){
 const list=T576[key],z=s.fix576??={l:{}};z.l??={};
 let i=Math.floor(h2752('576|'+key+'|'+title+'|'+(s.clock?.ticks??0))*list.length)%list.length;
 if(i===z.l[key])i=(i+1)%list.length;
 z.l[key]=i;
 return list[i];
}
function swap576(e){
 for(const [key,head,re,vars] of R576){
  if(!head.test(String(e.title)))continue;
  const text=String(e.text??''),m=re.exec(text);
  if(!m)continue;
  const next=fill576(pick576(key,e.title),vars(m));
  e.v576=key;
  e.text=text.slice(0,m.index)+next+text.slice(m.index+m[0].length);
  const copy=e.timeline88Id!=null?s.timeline88?.events?.[e.timeline88Id]:null;
  if(copy&&copy.text===text)copy.text=e.text;
  return true;
 }
 return false;
}
log=function(title,text,...rest){
 const head=s?.log?.[0],out=B576.log.call(this,title,text,...rest);
 if(on576()&&s)try{const e=s.log?.[0];if(e&&e!==head&&!e.v576)swap576(e);}catch(e){console.error(e);}
 return out;
};

// ---------- 3. 527: окна взрослым реже ----------
try{
 if(typeof cfg532==='object'&&cfg532?.fest){
  const g0=cfg532.fest.gap;
  Object.defineProperty(cfg532.fest,'gap',{configurable:true,enumerable:true,get(){return on576()?cfg576.fest.gap:g0;}});
 }
}catch(e){console.error(e);}

// ---------- 4. 477: «Остались ещё на день» — вариант (дописка к записи о поездке идёт мимо log) ----------
try{
 if(typeof T477==='object'&&T477?.sc?.stay?.r){
  const R=T477.sc.stay.r,v0=R.stay;
  Object.defineProperty(R,'stay',{configurable:true,enumerable:true,get(){
   try{if(!on576()||!s?.clock)return v0;const L=T576.stay477;return L[Math.floor(h2752('576|stay477|'+s.clock.ticks)*L.length)%L.length];}catch(e){return v0;}
  }});
 }
}catch(e){console.error(e);}
