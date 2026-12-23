'use strict';
/* flyer.js — diz se uma imagem é convite/cartaz de texto, por regra, sem IA (23/12/2026).

   Por quê: em 23/12 o destaque do dia foi o convite da Central Galeria (texto branco em fundo
   preto) no lugar da obra. O robô do Instagram pega a segunda foto do carrossel, e naquele post a
   segunda também era convite. O campo `cartaz: true` só funciona se alguém olhar a imagem.

   Como: convite tipográfico é cor chapada, sempre o mesmo valor de pixel. Fotografia nunca é, nem
   de parede branca, porque a luz varia. Medido nas 61 mostras em cartaz naquele dia: os dois
   convites deram 0,93; a obra mais lisa, escultura em fundo branco tratado, deu 0,72.

   O que NÃO pega: convite com foto de obra ao fundo e texto por cima. Esse ainda é `cartaz: true`. */
const path = require('path');
const CORTE = 0.85;

function sharp() {
  const dir = process.env.RENDER_DIR || path.join(__dirname, '.render');
  for (const t of [path.join(dir, 'node_modules', 'sharp'), 'sharp']) {
    try { return require(t); } catch (e) { /* tenta o próximo */ }
  }
  return null;
}

/* fração da imagem ocupada pela cor dominante (tolerância de 3 níveis por canal) */
async function chapado(entrada) {
  const S = sharp();
  if (!S) throw new Error('sharp não encontrado');
  const { data, info } = await S(entrada).flatten({ background: '#fff' }).toColourspace('srgb')
    .resize(400, 400, { fit: 'inside', kernel: 'nearest', withoutEnlargement: true })
    .raw().toBuffer({ resolveWithObject: true });
  const c = info.channels, conta = new Map();
  let moda = 0, max = 0;
  for (let i = 0; i < data.length; i += c) {
    const k = data[i] << 16 | data[i + 1] << 8 | data[i + 2], n = (conta.get(k) || 0) + 1;
    conta.set(k, n);
    if (n > max) { max = n; moda = k; }
  }
  const perto = (a, b) => Math.abs((a >> 16) - (b >> 16)) <= 3 && Math.abs((a >> 8 & 255) - (b >> 8 & 255)) <= 3 && Math.abs((a & 255) - (b & 255)) <= 3;
  let soma = 0;
  for (const [k, n] of conta) if (perto(k, moda)) soma += n;
  return soma / (info.width * info.height);
}

/* true/false, ou null quando não deu para medir. Quem chama decide o que fazer com null. */
async function ehFlyer(entrada) {
  try { return (await chapado(entrada)) >= CORTE; }
  catch (e) { console.warn('flyer.js: não medi (' + e.message + ')'); return null; }
}

module.exports = { chapado, ehFlyer, CORTE };
