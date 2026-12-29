#!/usr/bin/env node
/* brasil.js — as mostras de fora de São Paulo, que ficam em vernissages-br/dados.json. Sem IA.
   Rodado direto: baixa a lista para radar/brasil.json e a foto leve de cada mostra para img/br/ (cor e imagem da prévia).
   Pelo require: entrega as mostras no formato do acervo, para a página de cada artista somar São Paulo e o resto do Brasil.
   Fora do ar, vale a cópia anterior. BR_PASTA=<pasta do vernissages-br> lê do computador em vez da rede. */
const fs = require('fs'), path = require('path');
const R = __dirname, ARQ = path.join(R, 'radar', 'brasil.json'), FOTOS = path.join(R, 'img', 'br'), BR = 'https://vernissages.com.br', SP = 'https://vernissagessp.com.br', RAW = 'https://raw.githubusercontent.com/lucasnegrelli/vernissages-br/main/dados.json';
const slug = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
/* textos-brasil.json: o que a pessoa vai ver, em duas frases nossas, escritas a partir do que a casa publicou. Chave: cidade--casa--mostra */
const TXT = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'textos-brasil.json'), 'utf8')); } catch (e) { return {}; } })();
function mostras() {
  let D; try { D = JSON.parse(fs.readFileSync(ARQ, 'utf8')); } catch (e) { return []; }
  const K = Object.fromEntries(D.casas.map(c => [c.id, c])), C = Object.fromEntries(D.cidades.map(c => [c.s, c.n]));
  /* "Fulano e Beltrano" são dois artistas; "e outros" e "Coletiva" não são ninguém */
  const nomes = a => String(a || '').split(',').flatMap(x => x.replace(/ e outr[oa]s$/, '').split(' e ')).map(x => x.trim()).filter(x => x && !/^(coletiva|vários artistas|outr[oa]s|acervo d.+|coleção .+|arte nas coleções .+)$/i.test(x)).join(', ');
  return D.mostras.filter(m => K[m.v]).map(m => { const k = K[m.v], f = m.img && `img/br/${m.img}.webp`;
    return { id: `br--${slug(m.t)}--${m.v}`, t: m.t, a: nomes(m.a || m.ar), col: !m.a || / e outr[oa]s$|coletiva|acervo|cole[cç]/i.test(m.a), v: k.n, addr: k.end || '', ini: m.mes ? '' : m.ini || '', fim: m.fim || null, sai: m.sai || '', d: TXT[`${k.c}--${slug(k.n)}--${slug(m.t)}`] || '', cred: m.cr || '', img: f && fs.existsSync(path.join(R, f)) ? f : '', src: m.img ? `${BR}/img/${m.img}` : '', w: m.w || 0, h: m.h || 0,
      ql: m.longa ? 'Longa duração' : !m.fim ? 'Término não divulgado' : m.mes ? 'Até ' + MES[+m.fim.slice(5, 7) - 1] : '', casa: `${k.c}--${slug(k.n)}`, cid: C[k.c] || '', arq: `${k.c}--${slug(k.n)}--${slug(m.t)}`, fonte: m.u || '', url: `${SP}/m/${k.c}--${slug(k.n)}--${slug(m.t)}.html`, /* nacional.js troca por vernissages.com.br/<cidade>/<casa>/<mostra>/ */ urlCid: `${BR}/${k.c}/` }; });
}
/* as casas de fora, no formato das de São Paulo: gerar.js monta a página, nacional.js põe em vernissages.com.br/<cidade>/<casa>/ */
function casas() {
  let D; try { D = JSON.parse(fs.readFileSync(ARQ, 'utf8')); } catch (e) { return []; }
  const C = Object.fromEntries(D.cidades.map(c => [c.s, c]));
  return D.casas.filter(k => C[k.c]).map(k => { const cid = k.cid || C[k.c].n, p = String(k.end || '').split(', ').filter(x => x !== cid), u = p.length > 1 && !/\d|^(sala|loja|casa|lote|trecho|bloco|andar)/i.test(p[p.length - 1]) ? p.pop() : '', ig = (String(k.site || '').match(/instagram\.com\/([\w.]+)/) || [])[1] || '';
    return { name: k.n, addr: p.join(', '), b: u, lat: (k.ll || [])[0], lng: (k.ll || [])[1], site: ig ? '' : k.site || '', ig, tipo: k.gal ? 'galeria' : '', br: { id: `${k.c}--${slug(k.n)}`, c: k.c, cid, uf: C[k.c].uf, url: `${BR}/${k.c}/` } }; });
}
module.exports = { mostras, casas };
if (require.main === module) (async () => {
  const P = process.env.BR_PASTA, pega = async u => { const r = await fetch(u, { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(r.status + ' ' + u); return Buffer.from(await r.arrayBuffer()); };
  const txt = String(P ? fs.readFileSync(path.join(P, 'dados.json')) : await pega(RAW)), D = JSON.parse(txt); if (!(D.casas.length > 50 && D.mostras.length > 20)) throw new Error('lista curta demais, fica a anterior');
  fs.writeFileSync(ARQ, JSON.stringify(D)); fs.mkdirSync(FOTOS, { recursive: true });
  const falta = [...new Set(D.mostras.map(m => m.img).filter(Boolean))].filter(i => /^[\w.-]+$/.test(i) && !fs.existsSync(path.join(FOTOS, i + '.webp'))); let n = 0;
  await Promise.all(Array.from({ length: 6 }, async () => { for (let i; (i = falta.shift());) try { const b = P ? fs.readFileSync(path.join(P, 'img', i + '-p.webp')) : await pega(`${BR}/img/${i}-p.webp`); if (b.toString('latin1', 8, 12) !== 'WEBP') throw new Error('não é webp'); fs.writeFileSync(path.join(FOTOS, i + '.webp'), b); n++; } catch (e) { console.log('::warning::foto ' + i + ': ' + e.message); } }));
  console.log(`brasil: ${D.mostras.length} mostras fora de São Paulo, ${n} fotos novas`);
})().catch(e => { console.log('::warning::brasil.js: ' + e.message); });
