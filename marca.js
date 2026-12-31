/* A marca aparece sempre como VERNISSAGES, em caixa alta (regra do Lucas, 31/12/2026).
   Roda por último, sobre as páginas prontas. Os geradores e o dicionário seguem com "Vernissages".
   Só com inicial maiúscula: "vernissage" e "vernissages" como palavra comum ficam. Endereço, e-mail e @ também. */
const fs = require('fs'), path = require('path');
const RE = /(?<![\p{L}\p{N}_@\/.-])Vernissages(?![\p{L}\p{N}_.-](?!\s|$|<|"|'))/gu;
const marca = s => s.replace(RE, 'VERNISSAGES');
function passa(raiz) {
  let n = 0;
  (function anda(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (/^(\.|node_modules$|refs$|img$|molde$|docs$|previas$)/.test(e.name)) continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) anda(p);
      else if (/\.html$|^llms\.txt$/.test(e.name)) { const a = fs.readFileSync(p, 'utf8'); if (a.includes('Vernissages')) { const b = marca(a); if (b !== a) { fs.writeFileSync(p, b); n++; } } }
    }
  })(raiz);
  console.log(`marca: ${n} páginas com VERNISSAGES em caixa alta`);
}
module.exports = { marca, passa };
if (require.main === module) passa(__dirname);
