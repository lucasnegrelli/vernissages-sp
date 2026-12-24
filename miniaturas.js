#!/usr/bin/env node
/* miniaturas.js — versão leve de cada foto usada no site. Sem IA.
   img/p/<arquivo>.webp  até 900 px, para cartões, fichas e acervo
   img/g/<arquivo>.webp  até 1800 px, para o destaque
   img/o/<arquivo>.jpg   até 1200 px, para a prévia do link no WhatsApp e nas redes
   O original não muda (o social e o recorte fechado precisam dele). Só faz o que falta ou o que mudou de data.
   Medido em 23/12/2026: a home baixava quase 12 MB no celular. Uso: node miniaturas.js */
const fs = require('fs'), path = require('path');
let sharp; for (const p of [path.join(process.env.RENDER_DIR || path.join(__dirname, '.render'), 'node_modules', 'sharp'), path.join(__dirname, '.render', 'node_modules', 'sharp'), 'sharp']) { try { sharp = require(p); break; } catch (e) { /* próximo */ } }
if (!sharp) { console.error('sharp não instalado'); process.exit(1); }
const usadas = new Set();
for (const arq of ['dados.js', 'acervo.json', 'fotos-acervo.json']) {
  const t = fs.existsSync(path.join(__dirname, arq)) ? fs.readFileSync(path.join(__dirname, arq), 'utf8') : '';
  for (const m of t.matchAll(/"(img\/(?![pgo]\/)[^"\\]+\.(?:jpe?g|png|webp|avif))"/gi)) usadas.add(m[1]);
}
const vivas = new Set([...fs.readFileSync(path.join(__dirname, 'dados.js'), 'utf8').matchAll(/"(img\/[^"\\]+)"/g)].map(m => m[1]));
for (const d of ['p', 'g', 'o']) fs.mkdirSync(path.join(__dirname, 'img', d), { recursive: true });
(async () => {
  const fila = [];
  for (const u of usadas) for (const [d, lado, q] of [['p', 900, 76], ['g', 1800, 74], ['o', 1200, 78]]) {
    if (d === 'g' && !vivas.has(u)) continue;
    const de = path.join(__dirname, u), para = path.join(__dirname, 'img', d, path.basename(u) + (d === 'o' ? '.jpg' : '.webp'));
    if (fs.existsSync(de) && !fs.existsSync(para)) fila.push([de, para, lado, q]);
  }
  let ok = 0, a = 0, b = 0; const falha = [];
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (fila.length) {
      const [de, para, lado, q] = fila.shift();
      try { await sharp(de).rotate().resize({ width: lado, height: lado, fit: 'inside', withoutEnlargement: true }).flatten(para.endsWith('.jpg') ? { background: '#fff' } : false)[para.endsWith('.jpg') ? 'jpeg' : 'webp']({ quality: q }).toFile(para); ok++; a += fs.statSync(de).size; b += fs.statSync(para).size; }
      catch (e) { falha.push(path.basename(de) + ': ' + e.message.slice(0, 60)); }
    }
  }));
  console.log(`${ok} miniatura(s): ${(a / 1048576).toFixed(1)} MB viraram ${(b / 1048576).toFixed(1)} MB`);
  falha.forEach(f => console.log('  ! ' + f));
})();
