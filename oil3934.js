/* 393.4: в карточке «Люди» подпись строки («Последний адрес:», «Доверие», «близость») — жирным. Только вид, в сохранение ничего. */
(function(){
  var W=/(^|·\s*)(Доверие|доверие|напряжение|Напряжение|близость|Близость)(?=\s\d)/g;
  function tidy(){
    document.querySelectorAll(':is(.center,.left) article.person-card>p:not([data-lab393])').forEach(function(p){ /* 393.6: и в левой панели */
      p.setAttribute('data-lab393','1');
      if(p.children.length) return;
      var t=p.textContent, h=t.replace(/&/g,'&amp;').replace(/</g,'&lt;'), m=h.match(/^(\s*)([^:·]{2,32}):(\s)/);
      if(m) h=m[1]+'<b class="lab393">'+m[2]+':</b>'+m[3]+h.slice(m[0].length);
      else h=h.replace(W,'$1<b class="lab393">$2</b>');
      if(h!==t) p.innerHTML=h;
    });
  }
  var base=window.render;
  window.render=function(){ var r=base.apply(this,arguments); try{tidy()}catch(e){} return r; };
})();

/* 393.4: «География» — поездки строками: год, город, сколько дней, зачем и с кем. Только чтение, в сохранение ничего. */
(function(){
  if (typeof geoList3931 !== 'function') return;
  function who(id){ var p=(s.people||[]).find(function(x){return x.id===id}); return p&&p.name?p.name.split(' ')[0]:null; }
  function inv(id){ var l=s.familyTravel53&&s.familyTravel53.invitations; return id&&l?l.find(function(q){return q.id===id}):null; }
  function why(t){
    if (t.business54) return 'Командировка';
    if (t.visit62){ var n=who(t.visit62); return n?'В гости · '+n:'В гости'; }
    var q=inv(t.invite53);
    if (q){
      if (q.funeral27523) return 'Прощание';
      var hid=q.host||t.host53, h=who(hid), by=h?'позвал'+(((s.people||[]).find(function(x){return x.id===hid})||{}).gender==='f'?'а':'')+' '+h:null; /* 393.17: кто позвал */
      if (q.occasion54){ var ti=String(q.title||'Семейный повод').split(' · ')[0]; return by?ti+' · '+by:ti; }
      return by?by.charAt(0).toUpperCase()+by.slice(1):'По приглашению';
    }
    if (t.host53){ var hh=who(t.host53); if (hh) return 'В гости · '+hh; }
    return 'Отдых';
  }
  function mates(t){
    var q=inv(t.invite53), hid=q&&(q.host||t.host53);
    var ids=(t.party53||[t.companion]).filter(function(x){return x&&x!=='player'&&x!==hid});
    var ns=[]; ids.forEach(function(id){ var n=who(id); if(n&&ns.indexOf(n)<0) ns.push(n); });
    if (!ns.length) return 'одни';
    if (ns.length>3) return 'вместе: '+ns.slice(0,2).join(', ')+' и ещё '+(ns.length-2);
    return 'вместе: '+(ns.length===1?ns[0]:ns.slice(0,-1).join(', ')+' и '+ns[ns.length-1]);
  }
  var base=geoList3931;
  geoList3931=function(data){
    var h=base.apply(this,arguments), i=h.indexOf('<h3 class="geo-h3931">Поездки');
    if (i<0||!data.trips.length) return h;
    var by=new Map(); data.trips.forEach(function(t){ if(!by.has(t.country)) by.set(t.country,[]); by.get(t.country).push(t); });
    var home=data.current.country;
    var cs=[...by].sort(function(x,y){ return (y[0]===home)-(x[0]===home)||y[1].length-x[1].length||travelName103(x[0]).localeCompare(travelName103(y[0]),'ru'); });
    var out='<h3 class="geo-h3931">Поездки · '+data.trips.length+'</h3><div class="geo-trips3931">'+cs.map(function(e){
      var cc=e[0], list=e[1].slice().sort(function(a,b){ return (b.departed??b.closed??0)-(a.departed??a.closed??0); });
      var li=list.map(function(t){
        var y=geoYear3931(t.departed??t.closed), city=t.city||travelName103(cc);
        var w=why(t), m=mates(t); var meta=[t.days?t.days+' дн.':null, w, (m==='одни'&&inv(t.invite53))?null:m].filter(Boolean).join(' · ');
        return '<li class="trip3934"><span class="y3934">'+(y==null?'—':y)+'</span><span><b>'+esc(city)+'</b><small>'+esc(meta)+'</small></span></li>';
      }).join('');
      return '<details class="geo-tc3931" data-cc="'+esc(cc)+'"'+(oil3931.open[cc]?' open':'')+' ontoggle="geoFold3931(this)"><summary>'+
        esc(travelName103(cc))+'<span class="n3934">'+list.length+' '+geoPlural3931(list.length,'поездка','поездки','поездок')+'</span></summary><ul>'+li+'</ul></details>';
    }).join('')+'</div>';
    return h.slice(0,i)+out;
  };
})();
