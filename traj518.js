/* 518: «Траектория: каждый отрезок объясняет себя».
   Лента «Траектории» (oil39314.js — данные полос, развилки) рисуется здесь: у каждой полосы подпись и одна краска,
   каждый отрезок — кнопка, нажатие открывает окно-карточку 273: что это был за отрезок, с какого по какой месяц,
   как туда попали, как кончилось; у людей — почему человек на полосе. Пустые части — пунктиром с подписью.
   Нажатие мимо узкого отрезка попадает в ближайший (телефон). Развилки-ромбы открывают свою карточку.
   Только чтение: отрисовка и окна в s не пишут, случайные числа игры не тратятся, верхних let/var нет. */
(function(){
 var C=cfg518,T=T518;
 function fin(v,d){v=+v;return Number.isFinite(v)?v:(d==null?0:d);}
 function fill(t,o){return String(t==null?'':t).replace(/\{(\w+)\}/g,function(m,k){return o&&o[k]!=null?o[k]:'';});}
 function sex(t,f){return String(t==null?'':t).replace(/\{([^{}|]*)\|([^{}|]*)\}/g,function(m,a,b){return f?b:a;});}
 function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
 function up(t){t=String(t||'');return t?t.charAt(0).toUpperCase()+t.slice(1):t;}
 function plural(n,f){var a=Math.abs(n)%100,b=a%10;return a>10&&a<20?f[2]:b===1?f[0]:b>=2&&b<=4?f[1]:f[2];}
 function cname(cc){try{return (countries[cc]&&countries[cc].name)||'';}catch(e){return '';}}
 function mon(t){try{return typeof dateLabel86==='function'?String(dateLabel86(t)).toLowerCase():'';}catch(e){return '';}}
 function monOf(t){try{return typeof month273==='function'&&typeof monthOf273!=='undefined'?month273(t,monthOf273):mon(t);}catch(e){return mon(t);}}
 function dur(n){
  n=Math.max(0,Math.round(n));if(n<1)return T.lessMonth;
  var y=Math.floor(n/12),m=n%12,Y=y?y+' '+plural(y,T.y):'',M=m?m+' '+plural(m,T.m):'';
  return Y&&M?fill(T.dur,{Y:Y,M:M}):Y||M;
 }
 function when(g,D){return g.b>=D.now?fill(T.since,{A:monOf(g.a)}):fill(T.range,{A:mon(g.a),B:mon(g.b)});}
 function money(v,cc){if(!Number.isFinite(+v)||!(+v>0))return '';var cur='';try{cur=(countries[cc]&&countries[cc].currency)||'';}catch(e){}return Math.round(+v).toLocaleString('ru-RU')+(cur?'\u00a0'+cur:'');}
 function oil(){return typeof window.oil39314==='object'&&window.oil39314?window.oil39314:null;}
 function person(id){return (s.people||[]).find(function(p){return p&&p.id===id;})||null;}
 function kin(p){try{return typeof kinLabel2757==='function'?kinLabel2757(p):(p.role||'');}catch(e){return p.role||'';}}
 function female(p){return !!p&&p.gender==='f';}
 function forks(){return (s.forks306&&s.forks306.list)||[];}

 /* ---------- отрезки полос: данные 393.14 + промежутки ---------- */
 function lanes518(D){
  var L=D.lanes.map(function(l){return l.map(function(g){return {a:g.a,b:g.b,l:g.l,t:g.t,s:g.s||null};});});
  var t0=D.t0,now=D.now;
  /* учёба: до школы — пунктиром */
  if(L[1].length&&D.age>=C.schoolAge)L[1].unshift({a:t0,b:Math.min(now,t0+C.schoolAge*12),l:T.gap.pre,t:T.gap.preTitle,s:{k:'gap',g:'pre'},gap:1});
  /* работа: промежутки без работы с 18 лет */
  if(L[2].length){
   var from=t0+C.adult*12,jobs=L[2].slice().sort(function(a,b){return a.a-b.a;}),out=[],cur=from;
   jobs.forEach(function(g){if(g.a-cur>=C.gapMin)out.push({a:cur,b:g.a});cur=Math.max(cur,g.b);});
   if(now-cur>=C.gapMin)out.push({a:cur,b:now});
   out.forEach(function(x){var k=gapKind(x,L,D);L[2].push({a:x.a,b:x.b,l:T.gap[k],t:T.gap.idleTitle,s:{k:'gap',g:k},gap:1});});
   L[2].sort(function(a,b){return a.a-b.a;});
  }
  return L.map(pack);
 }
 function gapKind(x,L,D){
  var st=0;L[1].forEach(function(g){if(g.s&&(g.s.k==='edu'||g.s.k==='study'))st+=Math.max(0,Math.min(g.b,x.b)-Math.max(g.a,x.a));});
  if(st*2>=x.b-x.a)return 'study';
  if(x.b>=D.now){
   try{if(s.pension283&&s.pension283.ret)return 'retired';}catch(e){}
   try{if(s.practice343&&s.practice343.cur)return 'practice';}catch(e){}
   try{var b=s.enterprise152;if(b&&b.status!=='closed'&&b.status!=='sold')return 'biz';}catch(e){}
  }
  return 'idle';
 }
 /* накладывающиеся отрезки — строками */
 function pack(L){
  var ends=[];
  L.forEach(function(g){
   var r=-1;for(var i=0;i<ends.length;i++)if(ends[i]<=g.a){r=i;break;}
   if(r<0){if(ends.length<C.rows){r=ends.length;ends.push(0);}else{r=0;var m=ends[0];for(var j=1;j<ends.length;j++)if(ends[j]<m){m=ends[j];r=j;}}}
   g.row=r;ends[r]=Math.max(ends[r],g.b);
  });
  L.rows=Math.max(1,ends.length);
  return L;
 }
 function D518(){var O=oil();if(!O)return null;try{return O.data();}catch(e){return null;}}

 /* ---------- лента ---------- */
 function view518(){
  var O=oil(),D=D518();if(!O||!D)return '';
  var L=lanes518(D),span=D.now-D.t0;if(!(span>0))return '';
  var pc=function(t){return Math.max(0,Math.min(100,(t-D.t0)/span*100));};
  var any=L.some(function(l){return l.length;});
  if(!any&&!D.dots.length)return '';
  var ys=[],n=5,yy=D.y1-D.y0;
  for(var i=0;i<=n;i++){var yv=Math.round(D.y0+yy*i/n);if(!ys.length||ys[ys.length-1]!==yv)ys.push(yv);}
  var yh=ys.map(function(yv,i){var p=Math.max(0,Math.min(100,(yv-D.y0)/(yy||1)*100));return '<span style="left:'+p.toFixed(2)+'%" class="'+(i===ys.length-1?'r':i===0?'l':'')+(i===2||i===0||i===ys.length-1?'':' m')+'">'+yv+'</span>';}).join('');
  var legend=L.map(function(l,i){return l.length?'<li style="--c:'+C.colors[i]+'"><i></i><b>'+esc(T.lanes[i])+'</b> — '+esc(T.hints[i])+'</li>':'';}).join('');
  var lanes=L.map(function(l,i){
   if(!l.length)return '';
   var odd=0;
   var segs=l.map(function(g,j){
    if(!g.gap)odd++;
    var lbl=T.lanes[i],d=when(g,D);
    return '<button type="button" class="sg518'+(g.gap?' gap518':odd%2===0?' alt518':'')+'" style="left:'+pc(g.a).toFixed(2)+'%;width:'+Math.max(.6,pc(g.b)-pc(g.a)).toFixed(2)+'%;--row:'+g.row+'"'+
     ' data-l="'+i+'" data-j="'+j+'" data-a="'+g.a+'" data-f518="'+esc(g.l)+'" title="'+esc(g.t)+'" aria-label="'+esc(fill(T.aria,{L:lbl,X:g.t,D:d}))+'">'+esc(g.l)+'</button>';
   }).join('');
   return '<div class="ln14 ln518" style="--c:'+C.colors[i]+'"><b><i class="sw518"></i><span>'+esc(T.lanes[i])+'</span></b><div class="tr14 tr518" style="--rows:'+l.rows+'" data-l="'+i+'" onclick="trajTap518(event,'+i+')">'+segs+'</div></div>';
  }).join('');
  var KC={move:0,moveCity:0,leave:0,back:0,job:2,promo:2,quit:2,nojob:2,nopromo:2,study:1,nostudy:1,studyx:1,transfer:1,pair:3,cohabit:3,wed:3,split:3,divorce:3,ini:3,stay:3,kid:3,parent:3,nokids:3};
  var dots=D.dots.map(function(r){var f=O.forkText(r,D),p=pc(r.t),id=esc(JSON.stringify(String(r.i)));
   return '<i class="dt14 dt518'+(p>60?' rt':'')+'" role="button" tabindex="0" style="left:'+p.toFixed(2)+'%;--c:'+C.colors[KC[r.kind]==null?2:KC[r.kind]]+'" data-t="'+esc(f.head+'. '+(f.line?f.line+'. ':'')+f.what)+'" aria-label="'+esc(f.head)+'" onclick="trajDot518('+id+')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();trajDot518('+id+')}"></i>';}).join('');
  var cards=D.cards.map(function(r){var f=O.forkText(r,D),id=esc(JSON.stringify(String(r.i)));
   return '<div class="fk14 fk518" role="button" tabindex="0" onclick="trajDot518('+id+')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();trajDot518('+id+')}"><b>'+esc(f.head)+'</b>'+(f.line?'<span>'+esc(f.line)+'</span>':'')+'<em>'+esc(f.what)+'</em></div>';}).join('');
  var yrs=typeof years==='function'?years(D.age):D.age;
  return '<section class="tl14 tl518" aria-label="Траектория по годам"><p class="sub14">'+esc(fill(T.sub,{N:yrs}))+(D.dots.length?esc(T.subDots):'')+'</p>'+
   (legend?'<ul class="lg518">'+legend+'</ul>':'')+
   '<div class="sc14"><div class="in14" style="--ny:'+Math.max(1,D.y1-D.y0)+'"><div class="ln14 yr14"><b></b><div class="tr14">'+yh+'</div></div>'+
   '<div class="ln14 ax14"><b></b><div class="tr14"><i class="ax"></i>'+dots+'</div></div>'+lanes+'</div></div>'+
   (cards?'<div class="fks14">'+cards+'</div>':'')+'</section>';
 }
 window.trajView518=view518;

 /* ---------- нажатие: свой отрезок или ближайший ---------- */
 window.trajTap518=function(ev,l){
  try{
   var tr=ev&&ev.currentTarget,btn=ev&&ev.target&&ev.target.closest?ev.target.closest('button.sg518'):null;
   if(!btn&&tr){
    var x=ev.clientX,y=ev.clientY,best=null,bd=1e9;
    tr.querySelectorAll('button.sg518').forEach(function(b){
     var r=b.getBoundingClientRect(),dx=x<r.left?r.left-x:x>r.right?x-r.right:0,dy=y<r.top?r.top-y:y>r.bottom?y-r.bottom:0,d=dx+dy*2;
     if(d<bd){bd=d;best=b;}
    });
    if(best&&bd<=C.tap)btn=best;
   }
   if(!btn)return;
   segOpen518(+btn.getAttribute('data-l'),+btn.getAttribute('data-j'),+btn.getAttribute('data-a'));
  }catch(e){console.error(e);}
 };
 function segOpen518(l,j,a){
  var D=D518();if(!D)return;
  var L=lanes518(D)[l]||[],g=L[j];
  if(!g||g.a!==a){g=null;for(var i=0;i<L.length;i++)if(L[i].a===a){g=L[i];break;}}
  if(!g)g=L[j]||null;
  if(!g)return;
  var c=null;try{c=segCard518(l,g,D,L);}catch(e){console.error(e);c=null;}
  if(c)open518(c);
 }
 window.trajSeg518=segOpen518;

 /* ---------- окно ---------- */
 function open518(c){
  var acts=(c.acts||[]).filter(function(x){return x&&x.label&&typeof x.fn==='function';});
  var opts=acts.map(function(x){return {label:x.label,fn:x.fn};}).concat([{label:T.close,fn:function(){}}]);
  var main=acts.length?acts.slice(0,2).map(function(x){return x.label;}):[T.close];
  var rows=(c.rows||[]).filter(function(r){return r&&r.value;});
  if(typeof nextCard273!=='undefined')nextCard273={kind:'traj518',area:c.area||T.area,
   build:function(){return {rows:rows,sub:c.sub||'',more:(c.more||[]).filter(function(m){return m&&m.text;}),main:main,foot:[],text:false};}};
  var txt=[c.sub].concat(rows.map(function(r){return r.label+': '+r.value+(r.note?' ('+r.note+')':'');})).filter(Boolean).join('\n');
  show(c.title,typeof nextCard273!=='undefined'?'':txt,opts);
 }
 function area(l){return T.area+' · '+T.lanes[l];}
 function segCard518(l,g,D,L){
  var src=g.s||{},k=src.k;
  if(k==='gap')return gapCard(l,g,D);
  if(l===0)return resCard(g,D,src);
  if(l===1)return k==='school'?schoolCard(g,D):studyCard(g,D,src);
  if(l===2)return jobCard(g,D,src);
  if(l===3)return k==='kid'?kidCard(g,D,src):pairCard(g,D,src);
  return {title:g.t,area:area(l),rows:[{label:T.row.when,value:when(g,D)}]};
 }
 function lane0At(t,D){var L=D.lanes[0]||[];for(var i=0;i<L.length;i++)if(L[i].a<=t&&t<L[i].b)return L[i];return L.length?(t<L[0].a?L[0]:L[L.length-1]):null;}
 function placeAt(t,D){
  var g=lane0At(t,D);if(!g)return {cc:s.country,city:''};
  var sr=g.s||{};return {cc:sr.cc||s.country,city:sr.city||g.l||''};
 }
 function placeText(p){var n=cname(p.cc);return [p.city&&p.city!==n?p.city:'',n].filter(Boolean).join(', ');}
 function forkNear(kinds,t,test){
  var best=null,bd=1e9;
  forks().forEach(function(r){if(!r||kinds.indexOf(r.kind)<0||!Number.isFinite(+r.t))return;var d=Math.abs(r.t-t);if(d<=C.near&&d<bd&&(!test||test(r))){bd=d;best=r;}});
  return best;
 }

 /* где жили */
 function resCard(g,D,src){
  var rows=[],more=[],acts=[],cc=src.cc||s.country,city=src.city||'';
  var place=[city,cname(cc)].filter(Boolean).join(', ')||g.t;
  rows.push({label:T.row.where,value:place});
  rows.push({label:T.row.when,value:when(g,D)});
  rows.push({label:T.row.long,value:dur(g.b-g.a)});
  var how='';
  if(src.k==='birth')how=T.res.birth;
  else{
   var r=src.r||{},b=r.basis,base=b!=null?T.res.basis[b]:null;
   if(base)how=base;else if(b&&/[а-яё]/i.test(b))how=up(b)+'.';
   if(src.i===0&&r.from<=D.t0+12)how=how||T.res.lifeStart;
   var f=forkNear(['move','moveCity','back','leave'],r.from);
   if(f){
    if(f.pick&&f.pick.fam){var P=person(f.pick.fam);if(P)how+=sex(fill(T.res.with,{W:kin(P).toLowerCase()+' — '+P.name}),female(P));}
    var by=T.res.by[f.by];if(by&&!/Решили|решил/.test(how))how+=(how?' ':'')+by;
   }
  }
  if(how)rows.push({label:T.row.how,value:how.trim()});
  var home='';
  if(src.last&&s.housing)home=T.res.homes[s.housing.mode]||'';
  else{var f2=src.r?forkNear(['move','moveCity','back','leave'],src.r.from):null;if(f2&&f2.pick&&f2.pick.home)home=T.res.homes[f2.pick.home]||'';}
  if(home)rows.push({label:T.row.home,value:up(home)});
  if(src.last)rows.push({label:T.row.now,value:T.now});
  var ev=(src.more||[]).map(function(x){var bt=x&&T.res.basis[x.basis];if(!bt||T.res.quiet.indexOf(x.basis)>=0)return '';return D.yAt(fin(x.from,g.a))+' — '+bt.replace(/\.$/,'').toLowerCase();}).filter(Boolean);
  if(ev.length)rows.push({label:T.res.hereLabel,value:ev.join('; ')});
  if(cc&&cc!==s.country&&typeof countryLife391==='function'&&cname(cc)){var c2=cc;acts.push({label:fill(T.res.life,{C:cname(cc)}),fn:function(){countryLife391(c2);}});}
  return {title:place,area:area(0),sub:src.last?T.now:dur(g.b-g.a),rows:rows,more:more,acts:acts};
 }

 /* учёба */
 function schoolCard(g,D){
  var S=s.school||{},rows=[],p=placeAt(g.a,D);
  rows.push({label:T.row.where,value:placeText(p)});
  rows.push({label:T.row.when,value:when(g,D)});
  var type=S.type==='private'?T.school.private:S.type==='home'?T.school.home:S.type?T.school.public:'';
  if(type)rows.push({label:T.row.type,value:up(type)});
  if(Number.isFinite(+S.grades))rows.push({label:T.row.grades,value:String(Math.round(+S.grades))});
  var fx=S.final320;if(fx&&Number.isFinite(+fx.score))rows.push({label:T.row.exam,value:fill(T.school.exam,{N:Math.round(+fx.score)})});
  var lf=S.left452;
  if(lf)rows.push({label:T.row.left,value:fill(T.school.left,{A:typeof years==='function'?years(fin(lf.age,16)):lf.age,H:T.school.leftHow[lf.how]||''}).replace(/: \.$/,'.')});
  else rows.push({label:T.row.end,value:g.b>=D.now?T.school.doing:T.school.done});
  return {title:T.school.name,area:area(1),sub:dur(g.b-g.a),rows:rows,more:[{title:T.more,text:T.school.why}]};
 }
 function studyCard(g,D,src){
  var p=src.p,e=src.e||{},rows=[],X=s.path16||{};
  var lvl='',fld='',uni='',city='';
  try{lvl=(levels16&&levels16[p.level])||'';}catch(x){}
  try{fld=typeof programName26==='function'?programName26(p):(fields16[p.field]&&fields16[p.field].name)||'';}catch(x){}
  try{var u=typeof uni16==='function'?uni16(p):null;uni=(u&&u.name)||'';city=(u&&u.city)||p.city||'';}catch(x){}
  if(fld)rows.push({label:T.row.prog,value:fld});
  if(lvl)rows.push({label:T.row.level,value:lvl});
  if(uni)rows.push({label:T.row.uni,value:[uni,city,cname(p.country)].filter(Boolean).join(', ')});
  rows.push({label:T.row.when,value:when(g,D)});
  var months=fin(p.months,0);
  if(src.k==='study'){
   if(months)rows.push({label:T.row.term,value:fill(T.study.progress,{A:dur(fin(e.progress,0)),B:dur(months)})});
   rows.push({label:T.row.end,value:T.nowStudy});
  }else{
   if(months)rows.push({label:T.row.term,value:dur(months)});
   var st=e.expel97||e.expelled?'expelled':e.status;
   rows.push({label:T.row.end,value:T.study.status[st]||T.study.status.ended});
   var dp=(X.diplomas||[]).find(function(d){return d&&d.program46===p.id;});
   if(st==='completed'&&dp&&Number.isFinite(+dp.grade))rows.push({label:T.row.dip,value:String(Math.round(+dp.grade))});
  }
  var ap=(X.applications||[]).find(function(a){return a&&a.id===e.application;}),sc=ap&&ap.scholarship;
  if(sc&&sc.status==='awarded')rows.push({label:T.row.grant,value:fill(T.study.grant,{P:Math.round(fin(sc.coverage,1)*100)+'%'})});
  else if(sc&&sc.status==='rejected')rows.push({label:T.row.grant,value:T.study.grantNo});
  return {title:[lvl,fld].filter(Boolean).join(' · ')||g.t,area:area(1),sub:uni||dur(g.b-g.a),rows:rows};
 }

 /* работа */
 function jobCard(g,D,src){
  var X=s.path16||{},e=src.cur?(s.job||{}):(src.e||{}),title=e.title||g.t,rows=[];
  try{if(typeof jobTitle27516==='function')title=jobTitle27516(title)||title;}catch(x){}
  var apps=(X.jobApplications||[]).filter(function(a){return a&&a.vacancy&&a.vacancy.title===e.title;});
  var app=null;apps.forEach(function(a){if(['accepted','started','hired','ended45'].indexOf(a.status)>=0)app=a;});if(!app&&apps.length)app=apps[apps.length-1];
  var f=forkNear(['job'],g.a,function(r){return r.pick&&r.pick.t===e.title;});
  var emp=e.employer||(app&&app.vacancy.employer)||(f&&f.pick&&f.pick.e)||'';
  rows.push({label:T.row.pos,value:title});
  if(emp)rows.push({label:T.row.emp,value:emp});
  var p=src.cur&&s.job&&s.job.workplace?{cc:s.job.workplace.country||s.country,city:s.job.workplace.city||''}:placeAt(Math.max(g.a,g.b-1),D);
  rows.push({label:T.row.where,value:placeText(p)});
  rows.push({label:T.row.when,value:when(g,D)});
  rows.push({label:T.row.tenure,value:dur(g.b-g.a)});
  var came='',v=app&&app.vacancy;
  if(v&&v.inbound297)came=v.abroad402||(v.inbound297&&v.inbound297.kind==='abroad')?T.job.came.abroad:T.job.came.inbound;
  else if(v&&v.abroad402)came=T.job.came.abroad;
  else if(v&&(v.trainee305||e.trainee305))came=T.job.came.trainee;
  else if(app&&(app.intern320||app.v320))came=T.job.came.intern;
  else if(app)came=T.job.came.apply;
  else if(f)came=f.by==='life'?T.job.came.life:T.job.came.offer;
  if(came)rows.push({label:T.row.came,value:came});
  if(src.cur)rows.push({label:T.row.went,value:T.nowJob});
  else{var w='';try{w=typeof whyWork415==='function'?whyWork415(e):'';}catch(x){w='';}if(w)rows.push({label:T.row.went,value:up(w)});}
  var cc0=placeAt(g.a,D).cc,sa=(f&&f.pick&&f.pick.sal)||(v&&v.salary);
  var ma=money(sa,cc0);if(ma)rows.push({label:T.row.payA,value:fill(T.job.perMonth,{S:ma})});
  if(src.cur&&s.job){var mn=money(s.job.salary,s.country);if(mn)rows.push({label:T.row.payNow,value:fill(T.job.perMonth,{S:mn})});}
  return {title:title,area:area(2),sub:emp||dur(g.b-g.a),rows:rows};
 }

 /* близкие люди */
 function pairCard(g,D,src){
  var P=person(src.id),rows=[],more=[],acts=[];if(!P)return null;
  var f=female(P),n=P.name||g.t;
  rows.push({label:T.row.who,value:[kin(P),n].filter(Boolean).join(' — ')});
  rows.push({label:T.row.together,value:when(g,D)+' · '+dur(g.b-g.a)});
  var st=forks().filter(function(r){return r&&(r.who||[]).indexOf(P.id)>=0&&T.pair.kinds[r.kind]&&Number.isFinite(+r.t);}).sort(function(a,b){return a.t-b.t;});
  var seen={},story=st.filter(function(r){var k=r.kind+'|'+r.t;if(seen[k])return false;seen[k]=1;return true;}).map(function(r){return fill(T.pair.storyLine,{Y:r.y!=null?r.y:D.yAt(r.t),K:T.pair.kinds[r.kind]});});
  if(story.length)rows.push({label:T.row.story,value:story.join('; ')});
  var cur=P.role==='Партнер',dead=P.alive===false,end='',why='';
  if(cur&&!dead){end=T.pair.still;why=T.pair.whyNow;}
  else if(dead&&cur){end=sex(fill(T.pair.diedOn,{N:n,W:monIn(P,g)}),f).replace(/ \.$/,'.');why=sex(fill(T.pair.whyDied,{N:n}),f);}
  else{
   var pp=P.pair27579||{},h=T.pair.how[pp.how];
   end=h?sex(fill(h,{N:n}),f):T.pair.howAny;
   var cz=cause(P,fin(pp.t,g.b));if(cz)end+=' '+fill(T.pair.cause,{C:cz});
   if(pp.wed)end+=' '+T.pair.wedYes;
   why=T.pair.why;
  }
  if(end)rows.push({label:T.row.ended,value:end});
  if(why)rows.push({label:T.row.whyLane,value:why});
  acts.push({label:fill(T.card,{N:n}),fn:function(){if(typeof personDetail==='function')personDetail(P.id);}});
  return {title:n,area:area(3),sub:kin(P),rows:rows,more:more,acts:acts};
 }
 function deadT(P,d){var v=P&&P.died54;return fin(v&&typeof v==='object'?v.tick:v,d);}
 function monIn(P,g){var t=deadT(P,g.b);try{return typeof month273==='function'&&typeof monthIn273!=='undefined'?'в '+month273(t,monthIn273):mon(t);}catch(e){return mon(t);}}
 function cause(P,t){
  var sums={},best='',bv=0;
  (P.why27547||[]).forEach(function(w){if(!Array.isArray(w))return;if(!(w[0]<=t&&w[0]>=t-12))return;sums[w[1]]=(sums[w[1]]||0)+fin(w[2],0);});
  Object.keys(sums).forEach(function(k){if(T.pair.causes[k]&&sums[k]>bv){bv=sums[k];best=k;}});
  return best?T.pair.causes[best]:'';
 }
 function kidCard(g,D,src){
  var P=person(src.id),rows=[],more=[],acts=[];if(!P)return null;
  var f=female(P),n=P.name||g.t,k=kin(P);
  rows.push({label:T.row.who,value:[k,n].filter(Boolean).join(' — ')});
  rows.push({label:sex(T.row.born,f),value:mon(fin(P.bio27&&P.bio27.born,g.a))});
  if(P.adopted49)rows.push({label:T.row.how,value:T.kid.adopted});
  var dead=P.alive===false;
  if(dead)rows.push({label:sex(T.row.died,f),value:mon(deadT(P,g.b))});
  else{
   if(Number.isFinite(+P.age)&&typeof years==='function')rows.push({label:T.row.age,value:years(+P.age)});
   var lv=P.country&&P.country!==s.country?(typeof inCountry27536==='function'?up(inCountry27536(P.country)):cname(P.country)):'';
   if(lv)rows.push({label:T.row.lives,value:lv});
  }
  rows.push({label:T.row.whyLane,value:sex(fill(dead?T.kid.whyDied:T.kid.why,{N:n}),f)});
  acts.push({label:fill(T.card,{N:n}),fn:function(){if(typeof personDetail==='function')personDetail(P.id);}});
  return {title:n,area:area(3),sub:up(k)+(!dead&&Number.isFinite(+P.age)&&typeof years==='function'?', '+years(+P.age):''),rows:rows,more:more,acts:acts};
 }

 /* промежутки */
 function gapCard(l,g,D){
  var G=T.gap,k=g.s.g,rows=[{label:T.row.when,value:when(g,D)},{label:T.row.long,value:dur(g.b-g.a)}];
  if(k==='pre'){rows.unshift({label:T.row.where,value:placeText(placeAt(g.a,D))});return {title:G.preTitle,area:area(l),sub:dur(g.b-g.a),rows:rows,more:[{title:T.more,text:G.preText}]};}
  var text=G.idleText;
  if(k==='study'){var names=[];D.lanes[1].forEach(function(x){if(x.s&&(x.s.k==='edu'||x.s.k==='study')&&x.b>g.a&&x.a<g.b&&names.indexOf(x.t)<0)names.push(x.t);});text=fill(G.studyText,{P:names.join(', ')});}
  else if(k==='retired')text=G.retiredText;else if(k==='practice')text=G.practiceText;else if(k==='biz')text=G.bizText;
  rows.push({label:T.row.was,value:text});
  return {title:up(G[k]||G.idleTitle),area:area(l),sub:dur(g.b-g.a),rows:rows,more:[{title:T.more,text:G.why}]};
 }

 /* развилки */
 window.trajDot518=function(id){
  try{
   var O=oil(),D=D518();if(!O||!D)return;
   var r=forks().find(function(x){return x&&String(x.i)===String(id);});if(!r)return;
   var f=O.forkText(r,D),rows=[],acts=[];
   rows.push({label:T.row.when,value:mon(r.t)});
   if(f.line)rows.push({label:T.row.chose,value:f.line});
   if(f.what)rows.push({label:T.row.could,value:f.what});
   var who=(r.who||[]).map(person).filter(Boolean)[0];
   if(who){var w=who;acts.push({label:fill(T.card,{N:w.name}),fn:function(){if(typeof personDetail==='function')personDetail(w.id);}});}
   try{
    if(typeof on439==='function'&&on439()&&typeof mine439==='function'&&mine439(r)&&typeof state439==='function'&&typeof forkAsk439==='function'){
     var stt=state439(s.saveId,s,r);if(stt&&stt.ok){var sid=s.saveId,ri=r.i;acts.unshift({label:T.fork.back,fn:function(){forkAsk439(sid,ri,'list');}});}
    }
   }catch(e){}
   open518({title:f.head,area:T.area,sub:f.line||'',rows:rows,acts:acts});
  }catch(e){console.error(e);}
 };

 /* ---------- подписи отрезков: не помещается — короче, потом без подписи ---------- */
 function fit518(root){/* 528: те же подписи, но чтение и запись по очереди для всех отрезков сразу — не больше четырёх раскладок вместо одной-трёх на каждый отрезок */
  var L=[].slice.call((root||document).querySelectorAll('.tl518 button.sg518[data-f518]'));if(!L.length)return;
  var wide=function(sp){if(!sp.firstChild)return 0;var rg=document.createRange();rg.selectNodeContents(sp);return rg.getBoundingClientRect().width;};
  var A=L.map(function(sp){var f=sp.getAttribute('data-f518');if(sp.textContent!==f)sp.textContent=f;var w=f.split(' · ')[0],w1=w.split(' ')[0];return {sp:sp,f:f,c:[w!==f?w:null,w1!==w&&w1.length>2?w1:null,'']};});
  A.forEach(function(a){a.room=a.sp.clientWidth;a.over=wide(a.sp)+10>a.room;});
  for(var k=0;k<3;k++){var wrote=false;A.forEach(function(a){if(a.over&&a.c[k]!==null){a.sp.textContent=a.c[k];wrote=true;}});if(k===2)break;if(!wrote)continue;A.forEach(function(a){if(a.over)a.over=!!a.sp.firstChild&&wide(a.sp)+10>a.room;});}
 }
 var baseR=window.render;
 window.render=function(){var r=baseR.apply(this,arguments);try{var c=document.querySelector('#app .center');if(c&&c.querySelector('.tl518'))fit518(c);}catch(e){}return r;};
 var rz=0;window.addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){try{fit518(document);}catch(e){}},140);});
 window.traj518={lanes:function(){var D=D518();return D?lanes518(D):null;},card:function(l,j){var D=D518();if(!D)return null;var L=lanes518(D)[l]||[];return L[j]?segCard518(l,L[j],D,L):null;}};
})();
