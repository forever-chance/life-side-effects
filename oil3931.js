'use strict';
/* 393.1 «Масло: география, хронология, родня» — вид «Личного дела» по прототипу владелицы.
   Только отрисовка: читает то, что игра хранит (atlasData89, timelineState88, древо 90), в s не пишет и Math.random не тратит.
   Кнопки и их обработчики — прежние (atlasOpen89, timelineFilterSet88, timelineTogglePin88, timelinePlace88, timelinePerson88,
   treePerson90, treeCenter90); своё — только память страницы: «Весь мир / Ближе к дому» и раскрытые страны поездок. */
const oil3931 = { world: false, open: {} };

function geoYear3931(tick) {
  if (!Number.isFinite(tick)) return null;
  return Math.floor((s.year * 12 + s.clock.month + tick - s.clock.ticks) / 12);
}
function geoXY3931(q) {
  if (!q || !q.country) return null;
  const loc = typeof atlasLocations103 === 'function' ? atlasLocations103(q.country) : {};
  return (q.city && loc[q.city]) || Object.values(loc)[0] || null;
}
function geoPlace3931(q) {
  return [q.city, travelName103(q.country)].filter(Boolean).join(', ');
}
function geoPlural3931(n, a, b, c) {
  const t = n % 10, h = n % 100;
  return t === 1 && h !== 11 ? a : t >= 2 && t <= 4 && (h < 10 || h >= 20) ? b : c;
}
function geoToggle3931() {
  oil3931.world = !oil3931.world;
  render();
}
function geoFold3931(el) {
  oil3931.open[el.dataset.cc] = el.open;
}

function geoMap3931(data) {
  const lived = new Set([data.birth, ...data.periods, data.current].map(q => q && q.country).filter(Boolean));
  const visited = new Set(data.trips.map(t => t.country));
  // по порядку: рождение → места жительства → сейчас
  const homes = [];
  const pushHome = (q, kind) => {
    const xy = geoXY3931(q);
    if (!xy) return;
    const last = homes[homes.length - 1];
    if (last && last.xy[0] === xy[0] && last.xy[1] === xy[1]) { if (kind === 'current') last.kind = 'current'; return; }
    homes.push({ xy, kind, q });
  };
  if (data.birth && data.birth.country) pushHome(data.birth, 'birth');
  data.periods.forEach(q => pushHome(q, 'lived'));
  pushHome(data.current, 'current');
  const homeAt = tick => {
    let q = data.periods[0] || data.current;
    for (const p of data.periods) if (Number.isFinite(p.from) && p.from <= tick) q = p;
    return geoXY3931(q) || geoXY3931(data.current);
  };
  const trips = data.trips.map(t => ({ t, xy: geoXY3931(t), from: homeAt(t.departed ?? t.closed) })).filter(x => x.xy);
  const pts = [...homes.map(h => h.xy), ...trips.map(x => x.xy)];
  let box = [0, 0, 720, 290];
  if (!oil3931.world && pts.length) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    let w = Math.max(40, x1 - x0 + 28), h = Math.max(20, y1 - y0 + 20);
    if (w / h > 2.4) h = w / 2.4; else w = h * 2.4;
    box = [(x0 + x1) / 2 - w / 2, (y0 + y1) / 2 - h / 2, w, h];
  }
  const sc = Math.max(.12, box[2] / 720);
  const n = v => (Math.round(v * 10) / 10);
  const land = Object.entries(atlasPaths89).map(([id, d]) => {
    const playable = !!travelCountry103(id);
    const cls = lived.has(id) ? (id === data.current.country ? ' g-cur3931' : ' g-lived3931') : visited.has(id) ? ' g-vis3931' : '';
    const act = playable ? ' role="button" tabindex="0" aria-label="' + esc(travelName103(id)) + '" onclick="atlasOpen89(\'' + id + '\')"' +
      ' onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();this.dispatchEvent(new MouseEvent(\'click\'));}"' : '';
    return '<path class="g-land3931' + cls + '" d="' + d + '"' + act + '>' + (playable ? '<title>' + esc(travelName103(id)) + '</title>' : '') + '</path>';
  }).join('');
  let lines = '';
  for (let i = 1; i < homes.length; i++) {
    const a = homes[i - 1].xy, b = homes[i].xy;
    const mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - Math.abs(a[0] - b[0]) * .25 - 3 * sc;
    lines += '<path class="g-move3931" d="M' + n(a[0]) + ',' + n(a[1]) + ' Q' + n(mx) + ',' + n(my) + ' ' + n(b[0]) + ',' + n(b[1]) + '" style="stroke-width:' + n(1.6 * sc * 10) / 10 + '"/>';
  }
  const seenTrip = new Set();
  for (const x of trips) {
    if (!x.from) continue;
    const k = x.from.join() + '>' + x.xy.join();
    if (seenTrip.has(k) || (x.from[0] === x.xy[0] && x.from[1] === x.xy[1])) continue;
    seenTrip.add(k);
    lines += '<path class="g-trip3931" d="M' + n(x.from[0]) + ',' + n(x.from[1]) + ' L' + n(x.xy[0]) + ',' + n(x.xy[1]) + '" style="stroke-width:' + n(1.1 * sc * 10) / 10 + ';stroke-dasharray:' + n(3 * sc * 10) / 10 + ' ' + n(3 * sc * 10) / 10 + '"/>';
  }
  const marks = [], labels = new Map();
  const mark = (xy, kind, title) => {
    const k = xy.join() + kind;
    if (marks.some(m => m.k === k)) return;
    const r = (kind === 'current' ? 5 : kind === 'visited' ? 3.2 : 4) * sc;
    marks.push({ k, html: '<circle class="g-pt3931 g-' + kind + '3931" cx="' + n(xy[0]) + '" cy="' + n(xy[1]) + '" r="' + n(r * 10) / 10 + '"><title>' + esc(title) + '</title></circle>' });
  };
  trips.forEach(x => mark(x.xy, 'visited', geoPlace3931(x.t) + ' · ' + atlasLabels89.visited));
  homes.forEach(h => { mark(h.xy, h.kind, geoPlace3931(h.q) + ' · ' + atlasLabels89[h.kind]); if (h.q.city) labels.set(h.q.city, h.xy); });
  if (new Set(trips.map(x => x.t.city)).size <= 6) trips.forEach(x => { if (x.t.city && !labels.has(x.t.city)) labels.set(x.t.city, x.xy); });
  const order = { visited: 0, lived: 1, birth: 2, current: 3 };
  marks.sort((a, b) => order[a.k.replace(/^[\d.,-]+/, '')] - order[b.k.replace(/^[\d.,-]+/, '')]);
  const labs = [...labels].map(([city, xy]) => '<text class="g-lab3931" x="' + n(xy[0] + 6 * sc) + '" y="' + n(xy[1] - 5 * sc) + '" style="font-size:' + n(12 * sc * 10) / 10 + 'px;stroke-width:' + n(.8 * sc * 10) / 10 + '">' + esc(city) + '</text>').join('');
  return '<div class="map3931"><svg viewBox="' + box.map(n).join(' ') + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Карта: где жили и бывали">' +
    land + lines + marks.map(m => m.html).join('') + labs + '</svg></div>';
}

function geoList3931(data) {
  let h = '<div class="geo-now3931"><span>Сейчас живёте</span><b>' + esc(geoPlace3931(data.current)) + '</b></div>';
  const rows = [];
  const b = data.birth;
  if (b && b.country) rows.push(['Рождение' + (Number.isFinite(b.year) ? ' · ' + b.year : ''), geoPlace3931(b)]);
  data.periods.forEach(p => {
    const a = geoYear3931(p.from), z = p.to == null ? null : geoYear3931(p.to);
    const when = a == null ? '—' : p.to == null ? 'с ' + a : z !== a ? a + '–' + z : String(a);
    rows.push([when, geoPlace3931(p)]);
  });
  if (rows.length) h += '<h3 class="geo-h3931">Где жили</h3><dl class="geo-dl3931">' + rows.map(([k, v]) => '<div><dt>' + esc(k) + '</dt><dd>' + esc(v) + '</dd></div>').join('') + '</dl>';
  const trips = data.trips;
  if (trips.length) {
    const by = new Map();
    for (const t of trips) { if (!by.has(t.country)) by.set(t.country, []); by.get(t.country).push(t); }
    const home = data.current.country;
    const cs = [...by].sort((x, y) => (y[0] === home) - (x[0] === home) || y[1].length - x[1].length || travelName103(x[0]).localeCompare(travelName103(y[0]), 'ru'));
    h += '<h3 class="geo-h3931">Поездки · ' + trips.length + '</h3><div class="geo-trips3931">' + cs.map(([cc, list]) => {
      const cities = new Map();
      for (const t of list) { const k = t.city || travelName103(cc); if (!cities.has(k)) cities.set(k, []); cities.get(k).push(geoYear3931(t.departed ?? t.closed)); }
      const li = [...cities].sort((x, y) => y[1].length - x[1].length).map(([city, ys]) =>
        '<li><b>' + esc(city) + '</b>' + (ys.length > 1 ? ' · ' + ys.length + ' ' + geoPlural3931(ys.length, 'раз', 'раза', 'раз') : '') + ': ' +
        esc(ys.filter(y => y != null).sort((p, q) => p - q).join(', ') || '—') + '</li>').join('');
      return '<details class="geo-tc3931" data-cc="' + esc(cc) + '"' + (oil3931.open[cc] ? ' open' : '') + ' ontoggle="geoFold3931(this)"><summary>' +
        esc(travelName103(cc)) + ' · ' + list.length + ' ' + geoPlural3931(list.length, 'поездка', 'поездки', 'поездок') + '</summary><ul>' + li + '</ul></details>';
    }).join('') + '</div>';
  }
  return h;
}

if (typeof atlasView89 === 'function') {
  const base3931 = atlasView89;
  atlasView89 = function () {
    if (atlasCountry89) return base3931.apply(this, arguments).replace('<article class="dossier87">', '<article class="dossier87 flow3931 geo3931">');
    const data = atlasData89();
    const choices = [...new Set([data.birth, data.current, ...data.periods, ...data.trips].map(q => q && q.country).filter(id => id && travelCountry103(id)))]
      .sort((a, b) => travelName103(a).localeCompare(travelName103(b), 'ru'));
    const filters = '<div class="timeline-tools88 atlas-country-tools89" role="group" aria-label="Страны">' + choices.map(id =>
      '<button type="button" class="small" aria-pressed="false" onclick="atlasOpen89(\'' + id + '\')">' + esc(travelName103(id)) + '</button>').join('') + '</div>';
    return '<article class="dossier87 flow3931 geo3931"><div class="head3931"><h1>География жизни</h1>' +
      '<button type="button" class="small" onclick="geoToggle3931()">' + (oil3931.world ? 'Ближе к дому' : 'Весь мир') + '</button></div>' +
      '<div class="atlas-legend89">' + Object.keys(atlasLabels89).map(atlasBadge89).join('') + '</div>' +
      geoMap3931(data) + geoList3931(data) +
      (choices.length ? '<h3 class="geo-h3931">Страны подробнее</h3>' + filters : '') + '</article>';
  };
}

const timelineColor3931 = { family: 'var(--a3)', education: 'var(--a1)', career: 'var(--a2)', relationships: 'var(--a4)', places: 'var(--c2)', milestones: 'var(--tx)' };
if (typeof timelineView88 === 'function') {
  timelineView88 = function () {
    const archive = timelineState88();
    const filters = { all: 'Все события', ...timelineTopics88, pinned: 'Отмеченные' };
    const entries = Object.values(archive.events)
      .filter(e => timelineFilter88 === 'all' || e.topic === timelineFilter88 || (timelineFilter88 === 'pinned' && archive.pins[e.id]))
      .sort((a, b) => (b.year ?? -1) - (a.year ?? -1) || b.id - a.id);
    let out = '<article class="dossier87 flow3931 tl3931"><div class="head3931"><h1 class="timeline-title88">Хронология</h1><span class="cnt3931">' + entries.length + '</span></div>' +
      '<div class="timeline-tools88"><select class="timeline-filter88" aria-label="Фильтр событий" onchange="timelineFilterSet88(this.value)">' +
      Object.entries(filters).map(([id, title]) => '<option value="' + id + '"' + (id === timelineFilter88 ? ' selected' : '') + '>' + title + '</option>').join('') + '</select></div>';
    if (!entries.length) return out + '<p>В этой подборке пока нет событий.</p></article>';
    let group;
    for (const event of entries) {
      const year = event.year ?? 'Без даты';
      if (year !== group) {
        if (group !== undefined) out += '</ol>';
        out += '<h2 class="timeline-year88 yr3931"><span>' + esc(String(year)) + '</span></h2><ol class="timeline-list88 tll3931">';
        group = year;
      }
      const person = s.people.find(p => p.id === event.person);
      const place = event.place && [event.place.city, countries[event.place.country]?.name].filter(Boolean).join(', ');
      const pinned = Boolean(archive.pins[event.id]);
      const mark = pinned ? 'Снять отметку' : 'Отметить событие';
      const topic = event.topic && timelineTopics88[event.topic];
      const pic = person ? portraitHTML33(person, person.id) : '';
      out += '<li class="tle3931' + (pic ? ' pic3931' : '') + '" style="--c:' + (timelineColor3931[event.topic] || 'var(--a2)') + '">' +
        '<span class="tmk3931" aria-hidden="true"></span>' + (pic ? '<span class="tpic3931">' + pic + '</span>' : '') + '<div class="tbody3931">' +
        '<button type="button" class="timeline-star88" aria-pressed="' + pinned + '" aria-label="' + mark + '" title="' + mark + '" onclick="timelineTogglePin88(' + event.id + ')">' + (pinned ? '★' : '☆') + '</button>' +
        '<p class="dossier-muted87 timeline-date88">' + esc(timelineDate88(event)) + (topic ? ' <i>· ' + esc(topic) + '</i>' : '') + '</p>' +
        '<h3>' + esc(event.title) + '</h3>' + timelineBody243(event) +
        ((place || person) ? '<div class="tbtn3931">' +
          (place ? '<button type="button" class="small" onclick="timelinePlace88(' + event.id + ')">' + esc(place) + '</button>' : '') +
          (person ? '<button type="button" class="small" onclick="timelinePerson88(' + event.id + ')">Открыть карточку · ' + esc(person.name) + '</button>' : '') + '</div>' : '') +
        '</div></li>';
    }
    return out + '</ol></article>';
  };
}

if (typeof treeCard90 === 'function') {
  const card3931 = treeCard90;
  treeCard90 = function (graph, id, pos) {
    const html = card3931.apply(this, arguments);
    const p = graph && graph.people && graph.people.get ? graph.people.get(id) : null;
    const alive = id === 'player' ? !s.dead : !(p && p.alive === false);
    const cls = (id === 'player' ? ' me3931' : '') + (alive ? '' : ' dead3931');
    return cls ? html.replace('<div class="tree-node90"', '<div class="tree-node90' + cls + '"') : html;
  };
}
if (typeof treeView90 === 'function') {
  const tree3931 = treeView90;
  treeView90 = function () {
    return tree3931.apply(this, arguments).replace('<article class="dossier87">', '<article class="dossier87 flow3931 tree3931">');
  };
}

/* «Личное дело» после отрисовки: соседние однотипные раскрывашки — сеткой; факт абзацем после списка фактов и соседние
   списки — одной плиткой. Только разметка экрана (s не трогается). */
function oilTidy3931() {
  const d = document.querySelector('#app .dossier87:not(.flow3931)');
  if (!d) return;
  d.querySelectorAll('dl').forEach(dl => {
    if (!dl.isConnected || dl.closest('#modal')) return;
    let n = dl.nextElementSibling;
    while (n && n.tagName === 'DL') { const m = n.nextElementSibling; while (n.firstChild) dl.appendChild(n.firstChild); n.remove(); dl.classList.add('tile3931'); n = m; }
    const host = n ? dl : (dl.parentElement && dl.parentElement.lastElementChild === dl && !dl.parentElement.classList.contains('dossier-card87') ? dl.parentElement : null);
    let p = host ? host.nextElementSibling : null;
    while (p && p.tagName === 'P' && !p.children.length) {
      const m = p.textContent.trim().match(/^([^:.]{3,48}):\s+(.+?)\.?$/);
      if (!m) break;
      const row = document.createElement('div'); row.className = 'detail-row20';
      const dt = document.createElement('dt'); dt.textContent = m[1];
      const dd = document.createElement('dd'); dd.textContent = m[2].charAt(0).toUpperCase() + m[2].slice(1);
      row.append(dt, dd); dl.appendChild(row); dl.classList.add('tile3931');
      const q = p.nextElementSibling; p.remove(); p = q;
    }
  });
  d.querySelectorAll('.reference-body190 dl').forEach(dl => dl.classList.add('tile3931'));
  d.querySelectorAll('details').forEach(x => {
    if (!x.isConnected || x.parentElement.classList.contains('f2grid3931') || x.parentElement.classList.contains('dossier-pair207')) return;
    const run = [x]; let n = x.nextElementSibling;
    while (n && n.tagName === 'DETAILS' && n.className === x.className) { run.push(n); n = n.nextElementSibling; }
    if (run.length < 2) return;
    const w = document.createElement('div'); w.className = 'f2grid3931'; x.before(w); run.forEach(e => w.appendChild(e));
  });
  d.querySelectorAll(':scope>.dossier-card87').forEach(c => c.classList.toggle('wide3931', !!c.querySelector('.dossier-pair207,.f2grid3931')));
}

if (typeof render === 'function') {
  const render3931 = render;
  render = function () {
    const r = render3931.apply(this, arguments);
    try { oilTidy3931(); } catch (e) {}
    return r;
  };
}
