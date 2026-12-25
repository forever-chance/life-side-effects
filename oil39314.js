/* 393.14: «Траектория» и «Личное дело» по прототипу «Масло».
   «Траектория» — лента жизни по годам (полосы «Где жили / Учёба / Работа / Люди», точки развилок, три карточки развилок)
   над прежними разделами; «Личное дело» — папки в два столбца, ярлыки Oswald, языки — полосками величины.
   Только вид: s читается напрямую (path16() не зовётся — он заводит состояние), в сохранение ничего не пишется,
   Math.random не тратится; подписи, onclick и порядок прежних кнопок не меняются. */
(function(){
  var T={
    lanes:['Где жили','Учёба','Работа','Люди'],
    sub:'{N} одной полосой.',
    subDots:' Точки — развилки: наведите или нажмите, чтобы прочитать.',
    school:'Школа',own:' · своё жильё',
    fork:{move:'Переезд',moveCity:'Переезд',leave:'Своё жильё',back:'Возвращение',job:'Новая работа',promo:'Повышение',quit:'Ушли с работы',
      nojob:'Не стали менять работу',nopromo:'Отказ от повышения',study:'Учёба',nostudy:'Не пошли учиться',studyx:'Учёба брошена',transfer:'Перевод',
      pair:'Пара',cohabit:'Живёте вместе',wed:'Свадьба',split:'Расставание',divorce:'Развод',ini:'Предложение',stay:'Остались',nokids:'Больше детей не будет',
      parent:'Путь к родительству',kid:'Ребёнок',bz:'Своё дело',bzx:'Дело закрыто',elder:'Уход за родными',pet:'Питомец',petx:'Питомец',
      ill281:'Диагноз',turn379:'Перелом',idol354:'Агентство',ask316:'Ответ'},
    forkAny:'Развилка',
    could:'Могли выбрать: {X}.',
    byLife:'Так сложилось само.',byPartner:'Предложил партнёр.',byPlayer:'Решили вы.',byParents:'Решили взрослые.' /* 415 */
  /* 394: неиспользуемое «с {N}» убрано */
  };
  var COL=['var(--a4)','var(--a2)','var(--a1)','var(--a3)','var(--c3)'];
  var KC={move:'var(--a4)',moveCity:'var(--a4)',leave:'var(--a4)',back:'var(--a4)',job:'var(--a2)',promo:'var(--a2)',quit:'var(--a2)',nojob:'var(--a2)',nopromo:'var(--a2)',
    study:'var(--a1)',nostudy:'var(--a1)',studyx:'var(--a1)',transfer:'var(--a1)',pair:'var(--a3)',cohabit:'var(--a3)',wed:'var(--a3)',split:'var(--a3)',divorce:'var(--a3)',
    ini:'var(--a3)',stay:'var(--a3)',kid:'var(--a1)',parent:'var(--a1)',nokids:'var(--a1)'};
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function fill(t,o){return String(t).replace(/\{(\w+)\}/g,function(m,k){return o[k]==null?'':o[k];});}
  function first(n){return String(n||'').split(' ')[0];}
  function cname(cc){try{return (countries[cc]&&countries[cc].name)||cc||'';}catch(e){return cc||'';}}
  function yrs(n){try{return typeof years==='function'?years(n):n+' лет';}catch(e){return n+' лет';}}
  function on(){return document.documentElement.classList.contains('oil393');}

  /* ---------- данные ленты: только чтение ---------- */
  function data(){
    var S=s;if(!S||!S.clock)return null;
    var now=S.clock.ticks||0,mo=+S.clock.month||0,age=+S.age||0;
    var yNow=+S.year||0,t0=now-age*12-mo;            // начало года рождения
    if(!(now>t0))return null;
    var yAt=function(t){return Math.floor(yNow+(mo+(t-now))/12);};
    var X=S.path16||{},lanes=[[],[],[],[]];
    var push=function(i,a,b,label,title,full,src){a=Math.max(t0,a);b=Math.min(now,b);if(!(b>a)||!label)return;lanes[i].push({a:a,b:b,l:label,t:title||label,f:full,s:src||null});}; /* 518: src — откуда отрезок (окно «Траектории») */
    /* где жили */
    var R=(X.residenceHistory||[]).filter(function(r){return r&&Number.isFinite(+r.from);}).slice().sort(function(a,b){return a.from-b.from;});
    var bc=S.birthCountry||(S.identity17&&S.identity17.birthCountry)||(R[0]&&R[0].country)||S.country;
    if(!R.length||R[0].from>t0+12){push(0,t0,R.length?R[0].from:now,S.birthCity&&bc===(R[0]||{}).country?S.birthCity:(S.birthCity||cname(bc)),[S.birthCity,cname(bc)].filter(Boolean).join(', '),0,{k:'birth',cc:bc,city:S.birthCity||''});}
    R.forEach(function(r,i){
      var nx=R[i+1],last=!nx;
      var city=r.city||(last&&r.country===S.country&&S.housing&&S.housing.city)||(i===0&&r.country===bc&&S.birthCity&&r.from<=t0+age*12-200?S.birthCity:'');
      if(!city&&i===0&&r.country===bc&&S.birthCity&&(!S.housing||S.housing.city===S.birthCity))city=S.birthCity;
      var label=city||cname(r.country);
      if(last&&S.housing&&S.housing.mode==='own')label+=T.own;
      if(lanes[0].length){var pv=lanes[0][lanes[0].length-1];if(pv.l===label&&pv.b>=r.from-1){pv.b=Math.min(now,nx?nx.from:now);if(pv.s)(pv.s.more=pv.s.more||[]).push(r);return;}}
      push(0,r.from,nx?nx.from:now,label,[city,cname(r.country)].filter(Boolean).join(', ')+(last&&S.housing&&S.housing.mode==='own'?T.own:''),0,{k:'res',r:r,i:i,city:city,cc:r.country,last:last});
    });
    /* учёба: школа, законченная и идущая */
    if(age>=7){var sa=t0+7*12,sb=t0+18*12;push(1,sa,Math.min(sb,now),T.school,T.school,0,{k:'school'});}
    var lvl=function(p){try{return (levels16&&levels16[p.level])||'';}catch(e){return '';}};
    var pname=function(p){try{return typeof programName26==='function'?programName26(p):(p.title||'');}catch(e){return p.title||'';}};
    var pr=function(id){try{return typeof prog16==='function'?prog16(id):null;}catch(e){return null;}};
    (X.educationHistory||[]).forEach(function(e){
      if(!e||!Number.isFinite(+e.ended))return;var p=pr(e.program),m=(p&&p.months)||(+e.progress||12);
      var a=+e.ended-Math.max(1,(e.status==='completed'?m:(+e.progress||m)));
      push(1,a,+e.ended,p?(lvl(p)||pname(p)):'',p?[lvl(p),pname(p)].filter(Boolean).join(' · '):'',1,{k:'edu',e:e,p:p}); /* 518: без программы — без отрезка «—» */
    });
    if(X.study&&X.study.status!=='done'){var p2=pr(X.study.program);if(p2){var st=Number.isFinite(+X.study.startedAt)?+X.study.startedAt:now-(+X.study.progress||0);push(1,st,now,lvl(p2)||pname(p2),[lvl(p2),pname(p2)].filter(Boolean).join(' · '),1,{k:'study',e:X.study,p:p2});}}
    /* работа: ушедшие места и нынешнее */
    var F=(S.forks306&&S.forks306.list)||[];
    var forkJob=function(title,before){var t=null;F.forEach(function(r){if(r&&r.kind==='job'&&r.pick&&r.pick.t===title&&r.t<=before&&(t==null||r.t>t))t=r.t;});return t;};
    var E=((X.experience&&X.experience.employment)||[]).filter(function(e){return e&&e.title&&Number.isFinite(+e.end)&&!/^(salary|promotion|transfer|training)$/.test(e.type||'');}).slice().sort(function(a,b){return a.end-b.end;});
    var prevEnd=null;
    E.forEach(function(e){
      var m=Number.isFinite(+e.months299)?+e.months299:(+e.months>0?+e.months:null);
      var a=m!=null?+e.end-m:forkJob(e.title,+e.end);
      if(a==null)a=prevEnd!=null?prevEnd:+e.end-1;
      push(2,a,+e.end,e.title,e.title,0,{k:'job',e:e});prevEnd=+e.end;
    });
    if(S.job&&S.job.title){
      var a3=forkJob(S.job.title,now);
      if(a3==null)a3=prevEnd!=null?prevEnd:now-Math.max(1,(+S.job.tenure||0)*12);
      push(2,a3,now,S.job.title,S.job.title,0,{k:'job',cur:1});
    }
    /* люди: пары и дети */
    var P=S.people||[],seen={};
    var who=function(id,kinds,last){var t=null;F.forEach(function(r){if(r&&kinds.indexOf(r.kind)>=0&&(r.who||[]).indexOf(id)>=0&&(t==null||(last?r.t>t:r.t<t)))t=r.t;});return t;};
    P.forEach(function(p){
      if(!p||!p.id||seen[p.id])return;
      var cur=p.role==='Партнер',ex=p.role==='Бывший партнер';
      if(!cur&&!ex)return;
      var a=who(p.id,['pair','cohabit','wed','ini'],false);if(a==null)return;
      var b=cur?(p.alive===false&&Number.isFinite(+p.died54)?+p.died54:now):(p.pair27579&&Number.isFinite(+p.pair27579.t)?+p.pair27579.t:who(p.id,['split','divorce'],true));
      if(b==null)return;seen[p.id]=1;
      push(3,a,b,first(p.name),p.name,0,{k:'pair',id:p.id});
    });
    P.forEach(function(p){
      if(!p||!p.bio27||!Array.isArray(p.bio27.parents)||p.bio27.parents.indexOf('player')<0||!Number.isFinite(+p.bio27.born))return;
      var b=p.alive===false&&Number.isFinite(+p.died54)?+p.died54:now;
      push(3,+p.bio27.born,b,first(p.name),p.name,0,{k:'kid',id:p.id});
    });
    lanes[3].sort(function(x,y){return x.a-y.a;});
    if(lanes[3].length>5)lanes[3]=lanes[3].slice(-5);
    /* развилки */
    var top=[];try{if(typeof forkSummary306==='function')top=forkSummary306(S,8)||[];}catch(e){top=[];}
    var dots=[];
    F.forEach(function(r){if(r&&Number.isFinite(+r.t)&&r.t>=t0&&r.t<=now&&(r.a==null||r.a>=14))dots.push(r);});
    if(dots.length>14){var keep={};top.forEach(function(x){keep[x.i]=1;});dots=dots.filter(function(r){return keep[r.i];});}
    var cards=top.slice(0,3).map(function(x){for(var i=0;i<F.length;i++)if(F[i].i===x.i)return F[i];return null;}).filter(Boolean).sort(function(a,b){return a.t-b.t;});
    return {t0:t0,now:now,yAt:yAt,y0:yAt(t0),y1:yNow,lanes:lanes,dots:dots,cards:cards,age:age};
  }

  /* текст развилки: где можно — как в итогах жизни (309), иначе — из самой записи */
  var memoL=null;
  function finL(){
    try{
      if(typeof life309!=='function')return null;
      var key=[s.saveId,s.clock.ticks,(s.forks306&&s.forks306.list||[]).length].join('|');
      if(memoL&&memoL.k===key)return memoL.L;
      var keep=typeof finaleH309!=='undefined'?finaleH309:null,L=null;
      try{finaleH309=s;L=life309(s,s);}finally{finaleH309=keep;}
      memoL={k:key,L:L};return L;
    }catch(e){memoL=null;return null;}
  }
  function personName(id){var p=(s.people||[]).find(function(q){return q&&q.id===id;});return p?p.name:'';}
  function forkText(r,D){
    var y=r.y!=null?r.y:D.yAt(r.t),k=r.kind,pick=r.pick||{},alt=(r.alt||[])[0]||null;
    var head=y+' · '+(T.fork[k]||T.forkAny);
    var line='';
    if(/^(move|moveCity|back)$/.test(k))line=[pick.city,pick.cc&&pick.cc!==(r.ctx&&r.ctx.cc)?cname(pick.cc):''].filter(Boolean).join(', ');
    else if(pick.t)line=pick.t+(pick.e?' · '+pick.e:'');
    else if((r.who||[]).length)line=personName(r.who[0]);
    var what='';
    if(typeof forkView309==='function'){var L=finL();if(L){try{var v=forkView309(L,r);if(v&&v.what)what=v.what;if(v&&v.pick&&!line)line=v.pick;}catch(e){}}}
    if(!what&&alt){var x=alt.stay?alt.t:(alt.t||alt.city||(alt.cc?cname(alt.cc):''));if(x)what=fill(T.could,{X:x});}
    if(!what)what=r.by==='life'?T.byLife:r.by==='partner'?T.byPartner:r.by==='parents'?T.byParents:T.byPlayer; /* 415: «Решили взрослые» */
    return {head:head,line:line,what:what};
  }

  function view(){
    var D=null;try{D=data();}catch(e){D=null;}
    if(!D)return '';
    var span=D.now-D.t0,pc=function(t){return Math.max(0,Math.min(100,(t-D.t0)/span*100));};
    var ys=[],n=5,yy=D.y1-D.y0;
    for(var i=0;i<=n;i++){var yv=Math.round(D.y0+yy*i/n);if(!ys.length||ys[ys.length-1]!==yv)ys.push(yv);}
    var yh=ys.map(function(yv,i){var p=Math.max(0,Math.min(100,(yv-D.y0)/(yy||1)*100));return '<span style="left:'+p.toFixed(2)+'%" class="'+(i===ys.length-1?'r':i===0?'l':'')+(i===2||i===0||i===ys.length-1?'':' m')+'">'+yv+'</span>';}).join('');
    var any=D.lanes.some(function(l){return l.length;});
    if(!any&&!D.dots.length)return '';
    var lanes=D.lanes.map(function(L,i){
      if(!L.length)return ''; /* 415: пустой полосы («Работа», «Люди» в 18 лет) не показываем */
      var segs=L.map(function(g,j){var c=i===1&&g.l===T.school?'var(--c3)':COL[(i+j)%COL.length];
        return '<span style="left:'+pc(g.a).toFixed(2)+'%;width:'+Math.max(0.6,pc(g.b)-pc(g.a)).toFixed(2)+'%;--c:'+c+'" title="'+esc(g.t)+'" data-f="'+esc(g.l)+'">'+esc(g.l)+'</span>';}).join('');
      return '<div class="ln14"><b>'+T.lanes[i]+'</b><div class="tr14">'+segs+'</div></div>';
    }).join('');
    var dots=D.dots.map(function(r){var f=forkText(r,D),p=pc(r.t);
      return '<i class="dt14'+(p>60?' rt':'')+'" tabindex="0" style="left:'+p.toFixed(2)+'%;--c:'+(KC[r.kind]||'var(--a2)')+'" data-t="'+esc(f.head+'. '+(f.line?f.line+'. ':'')+f.what)+'" aria-label="'+esc(f.head)+'"></i>';}).join('');
    var cards=D.cards.map(function(r){var f=forkText(r,D);return '<div class="fk14"><b>'+esc(f.head)+'</b>'+(f.line?'<span>'+esc(f.line)+'</span>':'')+'<em>'+esc(f.what)+'</em></div>';}).join('');
    var nY=Math.max(1,D.y1-D.y0);
    return '<section class="tl14" aria-label="Траектория по годам"><p class="sub14">'+esc(fill(T.sub,{N:yrs(D.age)}))+(D.dots.length?esc(T.subDots):'')+'</p>'+
      '<div class="sc14"><div class="in14" style="--ny:'+nY+'"><div class="ln14 yr14"><b></b><div class="tr14">'+yh+'</div></div>'+
      '<div class="ln14 ax14"><b></b><div class="tr14"><i class="ax"></i>'+dots+'</div></div>'+lanes+'</div></div>'+
      (cards?'<div class="fks14">'+cards+'</div>':'')+'</section>';
  }

  /* подписи полос: не помещается — без подписи (полностью — в подсказке), посреди слова не режем */
  function fit(root){
    (root||document).querySelectorAll('.tl14 .tr14>span[data-f]').forEach(function(sp){
      var f=sp.getAttribute('data-f');if(sp.textContent!==f)sp.textContent=f;
      var nx=sp.nextElementSibling,room=sp.clientWidth;
      if(nx&&nx.offsetLeft<sp.offsetLeft+sp.offsetWidth)room=Math.max(0,nx.offsetLeft-sp.offsetLeft-4);
      var over=function(){if(!sp.firstChild)return false;var rg=document.createRange();rg.selectNodeContents(sp);return rg.getBoundingClientRect().width+12>room;};
      if(over()){var w=f.split(' · ')[0];if(w!==f)sp.textContent=w;if(over()){var w1=w.split(' ')[0];if(w1!==w&&w1.length>2)sp.textContent=w1;}if(over())sp.textContent='';}
    });
  }

  if(typeof trajectoryView16==='function'){
    var baseT=trajectoryView16;
    trajectoryView16=function(){
      var h=baseT.apply(this,arguments);
      if(!on())return h;
      var add='';try{add=typeof window.trajView518==='function'?window.trajView518():view();}catch(e){add='';} /* 518: полосы с кнопками — traj518.js */
      if(!add)return h;
      var k=h.indexOf('<div class="trajectory">');
      return k>=0?h.slice(0,k+24)+add+h.slice(k+24):add+h;
    };
  }

  window.oil39314={data:data,forkText:forkText,T:T}; /* 518: только чтение — для traj518.js */

  /* языки — полосками величины (A1…C2), как шкалы персонажа 393.9 */
  var CE=['A1','A2','B1','B2','C1','C2'];
  function hh(str){var x=2166136261;for(var i=0;i<str.length;i++){x^=str.charCodeAt(i);x=Math.imul(x,16777619);}x^=x>>>16;x=Math.imul(x,0x85ebca6b);x^=x>>>13;return (x>>>0)/4294967296;}
  function meter(label,n,max){var o='';for(var i=0;i<max;i++)o+=i<n?'<i style="--h:'+(7+Math.floor(hh(label+'|'+i)*4))+'px;--r:'+((hh(label+'|r'+i)*6)-3).toFixed(1)+'deg"></i>':'<i class="o"></i>';return o;}
  function tidy(){
    if(!on())return;
    var c=document.querySelector('#app .center');if(!c)return;
    if(c.querySelector('.tl14'))fit(c);
    c.querySelectorAll('.trajectory .path-card>h3').forEach(function(h){
      if(h.nextElementSibling&&h.nextElementSibling.classList&&h.nextElementSibling.classList.contains('lv14'))return;
      var m=/·\s*(A1|A2|B1|B2|C1|C2)(\s*·|\s*$)/.exec(h.textContent||'');if(!m)return;
      var n=CE.indexOf(m[1])+1,d=document.createElement('span');d.className='lv14';d.setAttribute('aria-hidden','true');
      d.innerHTML=meter(h.textContent.split(' · ')[0],n,6);h.insertAdjacentElement('afterend',d);
    });
  }
  var baseR=window.render;
  window.render=function(){var r=baseR.apply(this,arguments);try{tidy();}catch(e){}return r;};
  var rz=0;window.addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){try{tidy();}catch(e){}},120);});
  try{tidy();}catch(e){}
})();
