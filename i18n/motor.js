/* Tradução do site por regra e dicionário, sem IA. Serve no Node (traduzir.js, que gera /en/ e /es/) e no
   navegador (o que os scripts montam na tela). Texto sem tradução fica em português. */
(function (raiz, monta) { if (typeof module === 'object' && module.exports) module.exports = monta; else raiz.VSP_MOTOR = monta; })(this, function (L, dic) {
  var en = L === 'en', PT = 'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split(' ');
  var MES = (en ? 'January February March April May June July August September October November December' : 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre').split(' ');
  var CUR = (en ? 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec' : 'ene feb mar abr may jun jul ago sep oct nov dic').split(' ');
  var SEM = { domingo: ['Sunday', 'domingo'], segunda: ['Monday', 'lunes'], terça: ['Tuesday', 'martes'], quarta: ['Wednesday', 'miércoles'], quinta: ['Thursday', 'jueves'], sexta: ['Friday', 'viernes'], sábado: ['Saturday', 'sábado'], feriado: ['public holidays', 'festivos'], feriados: ['public holidays', 'festivos'] };
  var D = '(\\d{1,2})º? de (' + PT.join('|') + ')(?: de (\\d{4}))?', S = '(domingo|segunda|terça|quarta|quinta|sexta|sábado|feriados?)', H = '(\\d{1,2})h(\\d\\d)?', C = '(\\d{1,2}) (jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)(?: (\\d{2,4}))?';
  var k = en ? 0 : 1, cab = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  function data(d, m, a) { m = MES[PT.indexOf(m)]; return en ? d + ' ' + m + (a ? ' ' + a : '') : d + ' de ' + m + (a ? ' de ' + a : ''); }
  function curta(d, m, a) { return d + ' ' + CUR['jan fev mar abr mai jun jul ago set out nov dez'.split(' ').indexOf(m.toLowerCase())] + (a ? ' ' + a : ''); }
  function hora(h, m) { h = +h; if (!en) return h + (m ? ':' + m : ''); return (h % 12 || 12) + (m ? ':' + m : '') + (h < 12 || h === 24 ? 'am' : 'pm'); }
  function dia(s) { return SEM[s.toLowerCase()][k]; }
  var num = function (n) { return en ? n.replace(',', '.') : n; };
  /* [padrão, função(partes)] em ordem; o padrão vale para o texto inteiro */
  var R = [];
  function r(p, f) { R.push([new RegExp('^' + p + '$', 'i'), f]); }
  var q = function (a, b) { return en ? a : b; };
  r('(.+?) · (.+)', function (m) { return t(m[1]) + ' · ' + t(m[2]); });
  r('até (?:o dia )?' + D, function (m) { var d = data(m[1], m[2], m[3]); return cx(m[0], q('until ' + d, 'hasta el ' + d)); });
  r('até ' + C, function (m) { var d = curta(m[1], m[2], m[3]); return cx(m[0], q('until ' + d, 'hasta el ' + d)); });
  r('(abriu|abre|abertura|encerrada|encerrou|desde|fechou)(?: em)? (?:' + D + '|' + C + ')(?:, (.+))?', function (m) {
    var d = m[2] ? data(m[2], m[3], m[4]) : curta(m[5], m[6], m[7]), v = m[1].toLowerCase();
    var w = { abriu: ['opened ', 'inaugurada el '], abre: ['opens ', 'se inaugura el '], abertura: ['opening ', 'inauguración el '], encerrada: ['closed ', 'cerrada el '], encerrou: ['closed ', 'cerró el '], fechou: ['closed ', 'cerró el '], desde: ['since ', 'desde el '] }[v][k];
    return cx(m[0], w + d) + (m[8] ? ', ' + t(m[8]) : '');
  });
  r('(até|desde|abre|abriu|abertura) (\\d\\d)/(\\d\\d)', function (m) { var w = { 'até': ['until ', 'hasta el '], desde: ['since ', 'desde el '], abre: ['opens ', 'abre el '], abriu: ['opened ', 'abrió el '], abertura: ['opening ', 'inauguración '] }[m[1].toLowerCase()][k]; return cx(m[0], w + (+m[2]) + ' ' + CUR[m[3] - 1]); });
  r('(\\d\\d)/(\\d\\d)/(\\d{4})', function (m) { return (+m[1]) + ' ' + CUR[m[2] - 1] + ' ' + m[3]; });
  r('(\\d\\d)/(\\d\\d)', function (m) { return (+m[1]) + ' ' + CUR[m[2] - 1]; });
  /* de portas abertas: "Fechado hoje, abre amanhã às 10h", "Aberto agora, até 19h" */
  r('(fechado hoje|já fechou(?: hoje)?|aberto (?:agora|hoje)|aberta (?:agora|hoje)|abre (?:hoje|amanhã|domingo|segunda|terça|quarta|quinta|sexta|sábado))(?:,? (?:(abre) )?(hoje|amanhã|domingo|segunda|terça|quarta|quinta|sexta|sábado))?(?:,? (às|até(?: as| às)?|das) ' + H + '(?: às ' + H + ')?)?(, confirme com a casa)?\\.?', function (m) {
    var a = m[1].toLowerCase(), d = function (x) { x = x.toLowerCase(); return x === 'hoje' ? q('today', 'hoy') : x === 'amanhã' ? q('tomorrow', 'mañana') : q('on ', 'el ') + dia(x); };
    var s = /^fechado/.test(a) ? q('closed today', 'cerrado hoy') : /^já/.test(a) ? q('closed for the day', 'ya cerró') : /^abert/.test(a) ? q('open ', 'abierto ') + (/agora/.test(a) ? q('now', 'ahora') : q('today', 'hoy')) : q('opens ', 'abre ') + d(a.slice(5));
    if (m[3]) s += ', ' + q('opens ', 'abre ') + d(m[3]);
    if (m[5]) s += /^até/i.test(m[4]) ? q(' until ', ' hasta las ') + hora(m[5], m[6]) : m[7] ? q(' from ', ' de ') + hora(m[5], m[6]) + q(' to ', ' a ') + hora(m[7], m[8]) : q(' at ', ' a las ') + hora(m[5], m[6]);
    return cx(m[0], s) + (m[9] ? q(', check with the venue', ', confirma con el espacio') : '');
  });
  r('horário: (.+)', function (m) { return q('Hours: ', 'Horario: ') + t(m[1]); });
  r('ingresso a confirmar: (.+)', function (m) { return q('Ticket price to be confirmed: ', 'Entrada por confirmar: ') + t(m[1]); });
  r('em recesso, volta em ' + D, function (m) { return q('Closed for the holidays, back ', 'De vacaciones, vuelve el ') + data(m[1], m[2], m[3]); });
  r('fecha em (\\d+) dias?', function (m) { return cx(m[0], q('closes in ', 'cierra en ') + m[1] + dd(m[1])); });
  r('faltam? (\\d+) dias?', function (m) { return q(m[1] + dd(m[1]) + ' left', (m[1] === '1' ? 'falta 1' : 'faltan ' + m[1]) + dd(m[1])); });
  r('abre em (\\d+) dias?', function (m) { return cx(m[0], q('opens in ', 'abre en ') + m[1] + dd(m[1])); });
  r(D + '(?: a | até )' + D, function (m) { return data(m[1], m[2], m[3]) + q(' to ', ' al ') + data(m[4], m[5], m[6]); });
  r(D, function (m) { return data(m[1], m[2], m[3]); });
  r(C + '(?: a | até )' + C, function (m) { return curta(m[1], m[2], m[3]) + q(' to ', ' al ') + curta(m[4], m[5], m[6]); });
  r(C, function (m) { return curta(m[1], m[2], m[3]); });
  r(S + ' a ' + S, function (m) { return cab(q(dia(m[1]) + ' to ' + dia(m[2]), dia(m[1]) + ' a ' + dia(m[2]))); });
  r(S + '(?: e |, )' + S, function (m) { return cab(dia(m[1]) + q(' and ', ' y ') + dia(m[2])); });
  r(S, function (m) { return cx(m[0], dia(m[1])); });
  r(H + '(?: às | a | - |–)' + H, function (m) { return q(hora(m[1], m[2]) + ' to ' + hora(m[3], m[4]), hora(m[1], m[2]) + ' a ' + hora(m[3], m[4]) + ' h'); });
  r('(.+), a (\\d+(?:,\\d+)?) (k?m)', function (m) { return m[1] + q(', ', ', a ') + num(m[2]) + ' ' + m[3] + q(' away', ''); });
  r('(Em cartaz|Já mostrou) (?:em|no) ([^.]+)\\.', function (m) { return (/^Em/.test(m[1]) ? q('On view in ', 'En cartel en ') : q('Has shown in ', 'Ya mostró en ')) + m[2].replace(/(^|, | e )(?:no|em) /g, '$1').replace(/ e (?=[^,]+$)/, q(' and ', ' y ')) + '.'; });
  r('(\\d+(?:,\\d+)?) (k?m)(?: de você)?', function (m) { return num(m[1]) + ' ' + m[2] + (/você/.test(m[0]) ? q(' from you', ' de ti') : ''); });
  r('(.*?),? ?e mais (\\d+)', function (m) { return (m[1] ? m[1] + ' ' : '') + q('and ' + m[2] + ' more', 'y ' + m[2] + ' más'); });
  r('ver (?:em|na|no) (.+)', function (m) { return q('View at ', 'Ver en ') + m[1]; });
  r('ver todos \\((\\d+)\\)', function (m) { return q('See all (', 'Ver todos (') + m[1] + ')'; });
  r('ver mais \\((\\d+)\\)', function (m) { return q('See more (', 'Ver más (') + m[1] + ')'; });
  r('a partir de ([\\d.]+) ([A-Z]{3})(, cita bolsa)?', function (m) { return q('From ' + m[1].replace('.', ',') + ' ' + m[2], 'Desde ' + m[1] + ' ' + m[2]) + (m[3] ? q(', mentions a grant', ', menciona beca') : ''); });
  r('(.+), 20(\\d\\d)', function (m) { var a = dic[m[1]]; return (a || m[1]) + ', 20' + m[2]; });
  r('(\\d+) anos', function (m) { return m[1] + q(' years', ' años'); });
  /* créditos: "Foto de X. Cortesia Y." */
  r('(foto(?:s|grafia)?(?: de|:)|cortesia(?: d[aeo]s?)?|courtesy) (.+)', function (m) {
    var v = m[1].toLowerCase(), ini = /^foto/.test(v) ? q('Photo: ', 'Foto: ') : q('Courtesy ', 'Cortesía ');
    var i = m[2].search(/[.,;] (?:cortesia|foto)/i);
    return ini + (i > 0 ? m[2].slice(0, i + 2) + t(m[2].slice(i + 2)) : m[2]);
  });
  r('(.+?[.,;]) ((?:cortesia|foto(?: de|:)) .+)', function (m) { return t(m[1]) + ' ' + t(m[2]); });
  function dd(n) { return n === '1' ? q(' day', ' día') : q(' days', ' días'); }
  function cx(orig, s) { return /^[A-ZÀ-Ý]/.test(orig) ? cab(s) : s; }
  (dic['#regras'] || []).forEach(function (x) { R.push([new RegExp('^' + x[0] + '$'), function (m) { return x[1].replace(/\$(\d)(!?)/g, function (_, i, b) { return b ? t(m[+i] || '') : (m[+i] || ''); }).replace(/(\d+)#ª/g, function (_, n) { n = +n; var u = n % 10, d = n % 100; return n + (d > 10 && d < 14 ? 'th' : u === 1 ? 'st' : u === 2 ? 'nd' : u === 3 ? 'rd' : 'th'); }); }]); });
  function t(s) {
    if (!s) return s;
    s = s.replace(/VERNISSAGES/g, 'Vernissages'); /* página já pronta sai com a marca em caixa alta (marca.js) */
    var v = dic[s]; if (typeof v === 'string') return v;
    for (var i = 0; i < R.length; i++) { var m = R[i][0].exec(s); if (m) return R[i][1](m); }
    return dic['#parte'] ? dic['#parte'](s) || s : s;
  }
  /* mantém os espaços das pontas, que separam pedaços de frase */
  return function (s) {
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s), c = m[2].replace(/\s+/g, ' '); if (!c) return s;
    var n = t(c); return n === c ? s : m[1] + n + m[3];
  };
});
