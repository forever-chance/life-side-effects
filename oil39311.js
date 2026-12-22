/* 393.11 «Масло»: окна как в прототипе. Только вид: в s ничего не пишется, Math.random не тратится, подписи кнопок, заголовки,
   порядок вариантов и choose(i) прежние (textContent подписи не меняется). После показа окна (MutationObserver на #modal):
   шансы в подсказках — штампом, подзаголовок «Момент выбора» — смыслом окна (раздел или вид решения) и датой справа,
   «Финансы» — три больших числа, строки месяца с полоской величины, прогноз столбиками; «Что изменилось» и «Почему
   настроение такое» — большие числа и строки «причина — число»; «N из 100» — полоской. Карточку человека (.pic2731) не трогает. */
(function(){
  var R=document.documentElement;
  if (!R.classList.contains('oil393')) return;
  function h(str){ var x=2166136261; for(var i=0;i<str.length;i++){ x^=str.charCodeAt(i); x=Math.imul(x,16777619); } x^=x>>>16; x=Math.imul(x,0x85ebca6b); x^=x>>>13; x=Math.imul(x,0xc2b2ae35); x^=x>>>16; return (x>>>0)/4294967296; }
  function num(t){ var m=String(t||'').replace(/\u00a0|\u202f/g,' ').match(/([−\-+]?)\s*(\d[\d ]*(?:[.,]\d+)?)/); if(!m) return null; var v=parseFloat(m[2].replace(/ /g,'').replace(',','.')); return (m[1]==='−'||m[1]==='-')?-v:v; }
  /* сегменты — тот же приём, что шкалы 393.9 */
  function seg(label,n,slots){
    slots=slots||12; var f=Math.max(0,Math.min(slots,Math.round(n*slots/100))), out='';
    if(n>0&&f===0) f=1;
    for(var i=0;i<slots;i++){
      if(i<f){ var hh=6+Math.floor(h(label+'|h|'+i)*3), r=((h(label+'|r|'+i)*6)-3).toFixed(1); out+='<i style="--h:'+hh+'px;--r:'+r+'deg"></i>'; }
      else out+='<i class="o"></i>';
    }
    return out;
  }

  /* подзаголовок: смысл окна, если он известен честно (вид решения в «Ожидают ответа», очередь окон) */
  var kick={label:'',title:'',t:0};
  var KIND={admin45:'Документы',citizen27571:'Документы',living68:'Семья',occasion54:'Праздник',community54:'Город',social49:'Встреча',meeting53:'Встреча',study:'Учёба',job:'Работа',career:'Работа',permit:'Документы',sponsor:'Документы',family:'Семья',creative:'Творчество',business:'Своё дело',housing:'Жильё',trip:'Поездка',travel:'Поездка',health:'Здоровье'};
  function labelOfPending(q){ try{ if(q&&typeof pendingLabels24==='object'&&pendingLabels24&&typeof pendingLabels24[q.type]==='string') return pendingLabels24[q.type]; }catch(e){} return ''; }
  function remember(label){
    var m=document.getElementById('modal'); if(!m||!m.open||!label) return;
    var t=m.querySelector('h2'); kick={label:label,title:t?t.textContent:'',t:Date.now()};
    later();
  }
  function wrap(name,pick){
    var base=window[name]; if(typeof base!=='function') return;
    window[name]=function(){ var lab=''; try{ lab=pick.apply(this,arguments)||''; }catch(e){} var r=base.apply(this,arguments); try{ remember(lab); }catch(e){} return r; };
  }
  wrap('openDecision24',function(kind,id){ if(kind==='pending'){ var q=(window.s&&s.pending||[]).find(function(x){return x&&x.decisionId24===id;}); return labelOfPending(q); } return KIND[kind]||''; });
  wrap('resolvePending',function(){ return labelOfPending(window.s&&s.pending&&s.pending[0]); });
  wrap('shortcuts23',function(){ return 'Действия'; });
  ['housingSearch41','housingOffers41','rentalMenu','purchaseMenu'].forEach(function(n){ wrap(n,function(){ return 'Жильё'; }); });

  function eyebrow(m){
    var e=m.querySelector('.eyebrow'); if(!e) return;
    var d=document.querySelector('.clock-bar>div:first-child strong');
    var dt=d?Array.prototype.filter.call(d.childNodes,function(n){return !(n.classList&&n.classList.contains('age39320'));}).map(function(n){return n.textContent;}).join('').trim():''; /* 408: без возраста телефона («· 0») */
    if(dt&&e.getAttribute('data-d311')!==dt) e.setAttribute('data-d311',dt);
    if(e.textContent.trim()==='Момент выбора'){
      var t=m.querySelector('h2'), ok=kick.label&&t&&t.textContent===kick.title, lab=ok?kick.label:'';
      if(!lab){ var h3=m.querySelector('.detail-section20 h3'), x=h3&&h3.textContent.trim(); if(x&&x.length<=28&&!/\d/.test(x)) lab=x; }
      /* 408: подпись, которая повторяет заголовок («Жизнь в стране» над «Жизнь в стране · Россия»), — «Справка» */
      if(lab&&t&&t.textContent.trim().toLowerCase().split(' · ')[0]===String(lab).trim().toLowerCase()) lab='Справка';
      if(lab){ if(e.getAttribute('data-k311')!==lab) e.setAttribute('data-k311',lab); }
      else if(e.hasAttribute('data-k311')) e.removeAttribute('data-k311');
    }
  }

  /* шансы — штампом */
  var CH=/(согласятся|согласится|примут|возьмут|шанс|симпатия|пройти|пройдёт|выйдет|утвердят|продлят|останется|выиграть|блеск|согласие|ответят «да»)\s+(около\s+)?\d+(?:[.,]\d+)?\s?%/i;
  function stampText(node){
    var w=document.createTreeWalker(node,NodeFilter.SHOW_TEXT,null), list=[], n;
    while((n=w.nextNode())){ if(n.parentNode.closest('.stamp311')) continue; if(CH.test(n.nodeValue)) list.push(n); }
    list.forEach(function(tn){
      var v=tn.nodeValue, m=v.match(CH); if(!m) return;
      var i=m.index, sp=document.createElement('span'); sp.className='stamp311';
      sp.style.setProperty('--r',(((h(m[0])*5)-3.5)).toFixed(1)+'deg');
      sp.textContent=m[0];
      var after=document.createTextNode(v.slice(i+m[0].length));
      tn.nodeValue=v.slice(0,i);
      tn.parentNode.insertBefore(sp,tn.nextSibling); sp.parentNode.insertBefore(after,sp.nextSibling);
    });
  }
  function stampRow(row){
    var dt=row.querySelector('dt'), dd=row.querySelector('dd'); if(!dt||!dd||dd.querySelector('.stamp311')) return;
    if(!/шанс|вероятн|согласи|примут|возьмут/i.test(dt.textContent)) return;
    var w=document.createTreeWalker(dd,NodeFilter.SHOW_TEXT,null), n;
    while((n=w.nextNode())){ if(n.parentNode.closest('small')) continue; var m=n.nodeValue.match(/\d+(?:[.,]\d+)?\s?%/); if(!m) continue;
      var sp=document.createElement('span'); sp.className='stamp311 big311'; sp.style.setProperty('--r',(((h(m[0]+dt.textContent)*5)-3.5)).toFixed(1)+'deg'); sp.textContent=m[0];
      var after=document.createTextNode(n.nodeValue.slice(m.index+m[0].length)); n.nodeValue=n.nodeValue.slice(0,m.index);
      n.parentNode.insertBefore(sp,n.nextSibling); sp.parentNode.insertBefore(after,sp.nextSibling); break; }
  }

  /* «N из 100», «Накоплено N из M» — полоской */
  function bars(m){
    m.querySelectorAll('dl.top273 .row273 dd, .detail-row20 dd').forEach(function(dd){
      if(dd.querySelector('.sg311')) return;
      var t=dd.textContent.replace(/\u00a0|\u202f/g,' ');
      var a=t.match(/^\s*(\d+(?:[.,]\d+)?)\s*(?:из|\/)\s*100\b/), v=null;
      if(a) v=parseFloat(a[1].replace(',','.'));
      else { var b=t.match(/Накоплено\s+([\d ]+(?:[.,]\d+)?)[^\d]*?\s+из\s+([\d ]+(?:[.,]\d+)?)/); if(b){ var x=parseFloat(b[1].replace(/ /g,'').replace(',','.')), y=parseFloat(b[2].replace(/ /g,'').replace(',','.')); if(y>0) v=Math.min(100,x/y*100); } }
      if(v===null||isNaN(v)) return;
      var sp=document.createElement('span'); sp.className='sg sg311'; sp.setAttribute('aria-hidden','true');
      var row=dd.parentNode, lab=(row.querySelector('dt')||{}).textContent||'';
      sp.innerHTML=seg(lab,v,14); dd.appendChild(sp);
    });
  }

  /* «Финансы» */
  function finance(m){
    var sec=m.querySelector('section.bud27514'); if(!sec) return;
    var top=m.querySelector('dl.top273'); if(top){ top.classList.add('num311'); [].slice.call(top.querySelectorAll('.row273')).forEach(function(r){ var dd=r.querySelector('dd'), tx=''; if(dd) for(var i=0;i<dd.childNodes.length;i++){ if(dd.childNodes[i].nodeType===3) tx+=dd.childNodes[i].nodeValue; } r.classList.toggle('long311',tx.trim().length>12); }); }
    /* строки месяца — полоской величины */
    var lns=[].slice.call(sec.querySelectorAll('.ln27514')), max=0;
    lns.forEach(function(l){ var v=Math.abs(num((l.querySelector('dd')||{}).textContent)||0); if(v>max) max=v; });
    lns.forEach(function(l){
      if(l.querySelector('.sg311')) return;
      var dd=l.querySelector('dd'); if(!dd) return;
      var v=Math.abs(num(dd.textContent)||0), out=!!l.closest('dl')&&l.closest('dl')!==l.closest('.cols27514').firstElementChild;
      var sp=document.createElement('span'); sp.className='sg sg311'+(out?' out311':' in311'); sp.setAttribute('aria-hidden','true');
      sp.innerHTML=seg((l.querySelector('dt')||{}).textContent||'',max?v/max*100:0,12);
      l.insertBefore(sp,dd); l.classList.add('bar311');
    });
    /* прогноз — столбиками: высота по остатку на счёте, минус — красной штриховкой */
    var ul=sec.querySelector('ul.fc27514');
    if(ul){
      var lis=[].slice.call(ul.children), vals=lis.map(function(li){ var tx=(li.querySelector('b')||{}).textContent||'', v=num(tx)||0; return /не хват|минус|долг/i.test(tx)?-Math.abs(v):v; });
      var mx=Math.max.apply(null,vals.map(Math.abs).concat([1]));
      var sig=vals.join('|');
      if(ul.getAttribute('data-fc311')!==sig){
        ul.setAttribute('data-fc311',sig); ul.classList.add('cols311');
        lis.forEach(function(li,i){ var v=vals[i]; var mm=li.querySelector('.m27514'); if(mm){ var w=mm.textContent.trim(); mm.setAttribute('data-s311',w.length>4?w.slice(0,3):w); } var bar=li.querySelector(':scope>i.bar311'); if(!bar){ bar=document.createElement('i'); bar.className='bar311'; bar.setAttribute('aria-hidden','true'); li.insertBefore(bar,li.firstChild); } var P=Math.max.apply(null,vals.map(function(x){return Math.max(0,x)}).concat([0])), N=Math.max.apply(null,vals.map(function(x){return Math.max(0,-x)}).concat([0])), Z=120, S=(P+N)||1; ul.style.setProperty('--up311',Math.round(Z*P/S)+'px'); ul.style.setProperty('--dn311',Math.round(Z*N/S)+'px'); li.style.setProperty('--hp311',Math.max(3,Math.round(Math.abs(v)/S*Z))+'px'); li.classList.toggle('neg311',v<0); var bb=li.querySelector('b'); if(bb){ if(v<0){ var nn=Math.abs(v), cur=(bb.textContent.match(/\S+$/)||[''])[0]; bb.setAttribute('data-s311','−'+String(Math.round(nn)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0')+'\u00a0'+cur); } else bb.removeAttribute('data-s311'); } li.style.setProperty('--r311',((h(sig+i)*2)-1).toFixed(2)+'deg'); });
      }
    }
    /* две колонки: месяц слева, прогноз справа (узлы те же, только переложены) */
    if(!sec.querySelector(':scope>.L311')){
      var L=document.createElement('div'), Rr=document.createElement('div'); L.className='L311'; Rr.className='R311';
      var kids=[].slice.call(sec.children), right=false;
      kids.forEach(function(k){ if(k.tagName==='H4'&&/Прогноз/i.test(k.textContent)) right=true; (right?Rr:L).appendChild(k); });
      sec.appendChild(L); sec.appendChild(Rr);
    }
    var Rr2=sec.querySelector(':scope>.R311');
    if(Rr2&&!Rr2.querySelector('.tot311')){
      var rows=[];
      var ost=top&&[].slice.call(top.querySelectorAll('.row273')).find(function(r){ return /Остаётся/i.test((r.querySelector('dt')||{}).textContent||''); });
      var sm=ost&&ost.querySelector('small'), mm=sm&&sm.textContent.match(/на сч[её]те сейчас\s+(.+)$/i);
      if(mm) rows.push(['Накопления',mm[1].trim()]);
      var none=sec.querySelector('.none27514');
      if(none&&/нет/i.test(none.textContent)) rows.push(['Долги','нет']);
      if(rows.length){
        var tot=document.createElement('div'); tot.className='tot311'; tot.setAttribute('aria-hidden','true');
        rows.forEach(function(r){ var d=document.createElement('div'); var a=document.createElement('span'); a.textContent=r[0]; var b=document.createElement('b'); b.textContent=r[1]; if(r[1]==='нет') b.className='no311'; d.appendChild(a); d.appendChild(b); tot.appendChild(d); });
        Rr2.appendChild(tot);
      }
    }
  }

  /* «Что изменилось» и «Почему настроение такое» */
  var UP=/↑\s?\d+(?:[.,]\d+)?/g, DN=/↓\s?\d+(?:[.,]\d+)?/g;
  function arrows(dd){
    if(dd.getAttribute('data-ar311')) return; dd.setAttribute('data-ar311','1');
    var w=document.createTreeWalker(dd,NodeFilter.SHOW_TEXT,null), list=[], n; while((n=w.nextNode())) list.push(n);
    list.forEach(function(tn){
      var v=tn.nodeValue; if(!/[↑↓]\s?\d/.test(v)) return;
      var f=document.createDocumentFragment(), re=/([↑↓])\s?\d+(?:[.,]\d+)?/g, last=0, m;
      while((m=re.exec(v))){ if(m.index>last) f.appendChild(document.createTextNode(v.slice(last,m.index)));
        var before=v.slice(Math.max(0,m.index-14),m.index), bad=/напряж|устал/i.test(before);
        var good=(m[1]==='↑')!==bad, sp=document.createElement('span'); sp.className=good?'up311':'dn311'; sp.textContent=m[0]; f.appendChild(sp); last=m.index+m[0].length; }
      if(last<v.length) f.appendChild(document.createTextNode(v.slice(last)));
      tn.parentNode.replaceChild(f,tn);
    });
  }
  function bigRow(row,kind){
    var dd=row.querySelector('dd'); if(!dd||row.classList.contains('st311')) return;
    var tn=null; for(var i=0;i<dd.childNodes.length;i++){ if(dd.childNodes[i].nodeType===3&&dd.childNodes[i].nodeValue.trim()){ tn=dd.childNodes[i]; break; } }
    if(!tn) return;
    var v=tn.nodeValue, cut=v.lastIndexOf(' · '), big, was='';
    if(kind==='chg'&&cut>=0){ was=v.slice(0,cut+3); big=v.slice(cut+3); } else big=v;
    var dir=/↑|^\+/.test(big.trim())?'up':(/↓|^[−-]/.test(big.trim())?'dn':'');
    var dtt=(row.querySelector('dt')||{}).textContent||'';
    if(/Усталость/i.test(dtt)&&dir) dir=dir==='up'?'dn':'up';
    var f=document.createDocumentFragment();
    if(was){ var a=document.createElement('span'); a.className='was311'; a.textContent=was.slice(0,-3); f.appendChild(a); var sp=document.createElement('span'); sp.className='sep311'; sp.textContent=' · '; f.appendChild(sp); }
    var b=document.createElement('b'); b.className='big311'; b.textContent=big; f.appendChild(b);
    dd.replaceChild(f,tn);
    row.classList.add('st311'); if(dir) row.classList.add(dir+'311'); if(big.trim().length>8) row.classList.add('long311');
  }
  function changes(m){
    var more=m.querySelector('details.more273'), kind=more&&more.getAttribute('data-kind');
    if(kind!=='chg351'&&kind!=='mood351') return;
    var top=m.querySelector('dl.top273'); if(!top) return;
    var rows=[].slice.call(top.querySelectorAll('.row273'));
    if(kind==='chg351'){
      top.classList.add('num311','n4311');
      rows.forEach(function(r,i){ var t=(r.querySelector('dt')||{}).textContent||''; if(i<4&&/^(Деньги|Настроение|Здоровье|Усталость)/.test(t)) bigRow(r,'chg'); else { r.classList.add('ln311'); var dd=r.querySelector('dd'); if(dd) arrows(dd); } });
    } else {
      rows.forEach(function(r){ var dd=r.querySelector('dd'); if(!dd) return; var t=dd.textContent.trim(); r.classList.add('ln311');
        if(t.length<=14){ r.classList.add('val311'); if(/^\+/.test(t)) r.classList.add('up311'); else if(/^[−-]\s?\d/.test(t)) r.classList.add('dn311'); } });
    }
  }

  function tidy(){
    var m=document.getElementById('modal'); if(!m||!m.open) return;
    if(m.querySelector('.pic2731')) return; /* карточка человека — другая часть работы */
    eyebrow(m);
    m.querySelectorAll('.options>button small, .action-result24 small, .need273 small').forEach(stampText);
    m.querySelectorAll('dl.top273 .row273').forEach(stampRow);
    finance(m);
    changes(m);
    bars(m);
  }
  var q=false;
  function later(){ if(q) return; q=true; Promise.resolve().then(function(){ q=false; try{ tidy(); }catch(e){} }); }
  function hook(){ var m=document.getElementById('modal'); if(!m) return; new MutationObserver(later).observe(m,{childList:true,subtree:true,attributes:true,attributeFilter:['open']}); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',hook); else hook();
})();
