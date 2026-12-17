// 350 «Фон жизни»: сравнение прогонов run1212.js с BG350=1 (папка A) и BG350=0 (папка B) по восьми правилам.
//   node tools/diversity/bg350_an.js A B
// Числа — на жизнь (среднее и максимум): фон «Истории», зарисовки, мелочи близких, переезды родни, животное на улице,
// события семьи 340, внуки (записи / внуков в мире), пары круга, ссоры, разнообразие текстов вех детства.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const dd = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
const gi = dd.indexOf('const generalNotes277=['), ge = dd.indexOf('];', gi);
const NOTES = new Set([...dd.slice(gi, ge).matchAll(/\['([^']+)'/g)].map(m => m[1]));
const HOME = new Set(['Пазл сошёлся', 'Носки снова пара', 'Ключи нашли своё место', 'Дождь вовремя', 'Настольная победа']);
const MS = ['Собственное «нет»', 'Первый школьный год', 'Мир размером с дом', 'Чужие правила', 'Репетиция самостоятельности', 'Первые свои деньги', 'Куда после школы', 'На собственный риск'];
function load(dir) { return fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))); }
function life(r) {
  const L = r.logs || [], yrs = Math.max(1, (r.end && r.end.age || 0) - (r.start && r.start.age || 0));
  const cnt = re => L.filter(e => re.test(e.t)).length;
  const notes = L.filter(e => NOTES.has(e.t)), nd = {};
  for (const e of notes) nd[e.t] = (nd[e.t] || 0) + 1;
  const news = L.filter(e => e.g === 'Новости близких'), card = e => e.t.split(' · ').slice(1).join(' · ');
  const nc = {}; for (const e of news) nc[card(e)] = (nc[card(e)] || 0) + 1;
  const ppl = Array.isArray(r.fin && r.fin.ppl) ? r.fin.ppl : [];
  const grand = ppl.filter(p => /^(Внук|Внучка)$/.test(p[3] || p[2])).length;
  const q = r.q || {};
  return {
    yrs, recs: L.length / yrs,
    notes: notes.length, notesDup: notes.length - Object.keys(nd).length, notesMax: Math.max(0, ...Object.values(nd)),
    news: news.length, newsHome: news.filter(e => HOME.has(card(e))).length, newsDup: news.length - Object.keys(nc).length,
    moves: cnt(/^Переезд · /),
    street: q.street79 || 0,
    fam340: cnt(/^(Как прошло прощание|Как прошёл юбилей|Юбилей) · /),
    grandRec: cnt(/^(Родился внук|Родилась внучка|Родились внуки|Приёмный внук|Приёмная внучка) · /), grand,
    pairs: cnt(/^(Теперь пара|Новая пара|Одна семья) · /),
    quarrels: cnt(/^Ссора · /),
    ms: Object.fromEntries(MS.map(t => [t, (L.find(e => e.t === t) || {}).x || null]))
  };
}
function sum(dir) {
  const R = load(dir).map(life), n = R.length || 1;
  const keys = ['recs', 'notes', 'notesDup', 'notesMax', 'news', 'newsHome', 'newsDup', 'moves', 'street', 'fam340', 'grandRec', 'grand', 'pairs', 'quarrels'];
  const out = { n: R.length, yrs: Math.round(R.reduce((a, r) => a + r.yrs, 0) / n) };
  for (const k of keys) { const v = R.map(r => r[k]); out[k] = [Math.round(v.reduce((a, x) => a + x, 0) / n * 10) / 10, Math.max(0, ...v)]; }
  out.msDistinct = Object.fromEntries(MS.map(t => [t, new Set(R.map(r => r.ms[t]).filter(Boolean)).size + '/' + R.filter(r => r.ms[t]).length]));
  return out;
}
const [A, B] = process.argv.slice(2);
const a = sum(A), b = B ? sum(B) : null;
const label = { recs: 'записей в год', notes: 'городских зарисовок', notesDup: '  из них повторов', notesMax: '  одна и та же — раз', news: 'мелочей близких', newsHome: '  «дома» (ключи, носки…)', newsDup: '  повторов карточки', moves: 'переездов родни (записи)', street: 'окон «Животное на улице»', fam340: 'записей событий семьи 340', grandRec: 'записей о внуках', grand: 'внуков в мире', pairs: '«Теперь пара» / «Новая пара»', quarrels: 'записей «Ссора»' };
console.log('жизней:', b ? b.n + ' без 350 / ' + a.n + ' с 350' : a.n, '· лет жизни в среднем', b ? b.yrs + ' / ' + a.yrs : a.yrs);
console.log('на жизнь: среднее (максимум)' + (b ? '   было → стало' : ''));
for (const k of Object.keys(label)) console.log((label[k] + ':').padEnd(34), b ? `${b[k][0]} (${b[k][1]}) → ${a[k][0]} (${a[k][1]})` : `${a[k][0]} (${a[k][1]})`);
console.log('вехи детства — разных текстов / жизней с вехой:');
for (const t of MS) console.log('  ' + t.padEnd(30), b ? b.msDistinct[t] + ' → ' + a.msDistinct[t] : a.msDistinct[t]);
