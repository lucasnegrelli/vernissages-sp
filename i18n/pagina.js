/* Traduz o HTML pronto de uma página: textos, rótulos e links. Usado pelo traduzir.js e, por br/i18n/, pelas cidades do vernissages-br. */
const dec = s => s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, '\u00a0').replace(/&#9829;/g, '♥').replace(/&amp;/g, '&');
const cod = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const codA = s => cod(s).replace(/"/g, '&quot;');
/* t: tradutor (motor.js). troca(href, L): endereço na língua. falta: conta o que ficou em português */
function traduz(html, L, t, troca, falta = {}) {
  const marca = s => { const c = s.trim().replace(/\s+/g, ' '); const n = t(s); if (n === s && /[a-zà-ú]{3}/.test(c)) falta[c] = (falta[c] || 0) + 1; return n; };
  const fora = []; /* <style>, <script> e <svg> não passam pela tradução */
  html = html.replace(/<(style|script|svg)\b[\s\S]*?<\/\1>/g, m => { fora.push(m); return '\u0001' + (fora.length - 1) + '\u0002'; });
  html = html.replace(/<option>([^<]*)</g, (_, x) => `<option value="${codA(dec(x))}">${x}<`);
  html = html.replace(/<([a-z][a-z0-9]*)((?:\s+[^\s=>]+(?:="[^"]*")?)*)\s*(\/?)>/gi, (tag, nome, at, f) => {
    let a = at.replace(/\b(aria-label|title|placeholder)="([^"]+)"/g, (_, n, v) => `${n}="${codA(marca(dec(v)))}"`);
    if (nome === 'a' && !/ hreflang=/.test(a)) a = a.replace(/\bhref="([^"]*)"/, (_, h) => `href="${codA(troca(dec(h), L))}"`);
    return '<' + nome + a + (f ? '/' : '') + '>';
  });
  html = html.replace(/>([^<\u0001\u0002]+)(?=<|\u0001)|\u0002([^<\u0001]+)(?=<|\u0001)/g, (m, x, y) => m[0] + cod(marca(dec(x || y))));
  return html.replace(/\u0001(\d+)\u0002/g, (_, i) => fora[+i]);
}
module.exports = { dec, cod, codA, traduz };
