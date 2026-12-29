const a = require('assert'), { perda } = require('./cheio.js'), { larga } = require('./cheio.js');
a(larga(2000, 1334)); a(larga(1600, 900)); a(!larga(1200, 800)); a(!larga(1700, 1420)); a(!larga(4000, 1000));
a(perda(1080, 1200, 1080, 1200) < .001); a(perda(1000, 1000, 1080, 1200) < .25); a(perda(1600, 1000, 1080, 1200) > .25); a(perda(700, 1000, 1080, 1200) < .25);
console.log('cheio: ok');
