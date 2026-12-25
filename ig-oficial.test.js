'use strict';
const assert = require('assert');
process.env.IG_LEITURA_TOKEN = 'segredo-de-teste'; process.env.IG_LEITURA_ID = '1';
const ig = require('./ig-oficial.js');
const agora = new Date().toISOString(), velho = '2020-01-01T00:00:00+0000';
const resp = (j, ok = true) => ({ ok, status: ok ? 200 : 400, json: async () => j });
const post = (o) => Object.assign({ id: '9', caption: 'Abertura', media_type: 'IMAGE', media_url: 'https://x/a.jpg', permalink: 'https://www.instagram.com/p/ABC/', timestamp: agora }, o);
const media = l => resp({ business_discovery: { media: { data: l } } });
(async () => {
  let urls = [];
  global.fetch = async (u) => { urls.push(decodeURIComponent(u)); return /username\(pessoal\)/.test(decodeURIComponent(u)) ? resp({ error: { message: 'Invalid user id', code: 110 } }, false)
    : media([post(), post({ permalink: 'https://www.instagram.com/p/OLD/', timestamp: velho }), post({ permalink: 'https://www.instagram.com/reel/VID/', media_type: 'VIDEO' }),
      post({ permalink: 'https://www.instagram.com/p/CAR/', media_type: 'CAROUSEL_ALBUM', children: { data: [{ media_type: 'IMAGE', media_url: '1' }, { media_type: 'VIDEO', media_url: 'v' }, { media_type: 'IMAGE', media_url: '2' }] } })]); };
  let r = await ig.buscar(['casa', 'pessoal', 'ruim){x'], { espera: 0 });
  assert.deepStrictEqual(r.filter(p => p.shortCode).map(p => p.shortCode), ['ABC', 'VID', 'CAR']);
  assert.deepStrictEqual(r.find(p => p.shortCode === 'CAR').images, ['1', '2']);
  assert.deepStrictEqual(r.find(p => p.shortCode === 'VID').images, []);
  assert.deepStrictEqual(r.filter(p => p.error).map(p => p.username), ['pessoal', 'ruim){x']);
  assert(!urls.some(u => u.includes('segredo')), 'token não pode ir na URL');
  /* API sem suporte a children: tenta uma vez e segue com a capa */
  urls = []; global.fetch = async u => { u = decodeURIComponent(u); urls.push(u); return u.includes('children') ? resp({ error: { message: 'Tried accessing nonexisting field (children)', code: 100 } }, false) : media([post()]); };
  r = await ig.buscar(['a', 'b'], { espera: 0 });
  assert.strictEqual(r.length, 2); assert.strictEqual(urls.length, 3);
  console.log('ok: leitura oficial do Instagram');
})().catch(e => { console.error(e); process.exit(1); });
