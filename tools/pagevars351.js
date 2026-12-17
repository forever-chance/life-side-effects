// 351: верхние let/var всех скриптов страницы — список переменных, которые проба варианта (fixes351.js tryFn351)
// снимает и возвращает (pageVars351). node tools/pagevars351.js — печатает список; verify351 сверяет его с fixes351.js.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
let acorn = null;
try { acorn = require('acorn'); } catch (e) { acorn = require('/opt/node-tools/node_modules/acorn'); }
function pageVars(root = ROOT) {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const files = [...html.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]).filter(f => !/^fixes351/.test(f));
  const out = [], seen = new Set();
  const add = n => { if (!seen.has(n)) { seen.add(n); out.push(n); } };
  const ids = (p, cb) => { if (!p) return; if (p.type === 'Identifier') cb(p.name); else if (p.type === 'ObjectPattern') p.properties.forEach(x => ids(x.value || x.argument, cb)); else if (p.type === 'ArrayPattern') p.elements.forEach(x => ids(x, cb)); else if (p.type === 'AssignmentPattern') ids(p.left, cb); else if (p.type === 'RestElement') ids(p.argument, cb); };
  for (const f of files) {
    const fp = path.join(root, f); if (!fs.existsSync(fp)) continue;
    let ast; try { ast = acorn.parse(fs.readFileSync(fp, 'utf8'), { ecmaVersion: 'latest', sourceType: 'script', allowHashBang: true }); } catch (e) { continue; }
    for (const st of ast.body) if (st.type === 'VariableDeclaration' && st.kind !== 'const') for (const d of st.declarations) ids(d.id, add);
  }
  return out;
}
module.exports = { pageVars };
if (require.main === module) console.log(pageVars().join(' '));
