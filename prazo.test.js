/* Frases reais de chamadas que o radar leu. Errou uma no ar? Copie a frase para cá antes de consertar. */
const { acharPrazo } = require('./prazo.js');
const C = [
  ['Luis Maluf', '2026-10-21', 'residência, que será realizada de 6 de janeiro a 26 de fevereiro de 2027, em São Paulo. As inscrições são gratuitas e podem ser realizadas até 7 de novembro de 2026, às 18h. A residência acontece de 6 de janeiro a 26 de fevereiro de 2027.', '2026-11-07'],
  ['CRUZO', '2026-12-09', 'Estão abertas, até 13 de dezembro de 2026, as inscrições gratuitas para a Residência Artística C.R.U.Z.O. A divulgação do resultado e a convocação para a segunda etapa estão previstas para 22 de janeiro de 2027.', '2026-12-13'],
  ['Mezanino FAAP', '', 'Gigantes, do tamanho de uma casa fica exposto até 28 de fevereiro de 2027 no Mezanino do MAB FAAP.', null],
  ['Juntó', '', 'O Instituto estará fechado entre 24.dez 2026—1.jan 2027. Inscrições e prazos: – Inscrições abertas de 26 de outubro a 15 de novembro de 2026 – Entrevistas de 23 a 25 de novembro de 2026 – Avaliações e encerramento da residência entre 21 e 26 de fevereiro de 2027', '2026-11-15'],
  ['Pivô Boulevard', '', 'INSCRIÇÕES PRORROGADAS ATÉ 20 DE OUTUBRO DE 2026, ÀS 23:59. As inscrições acontecem de 15 de setembro a 15 de outubro de 2026, até às 23h59. Ciclo #1 Período: 01 a 30 de junho de 2027', '2026-10-20'],
  ['Parque Global', '2026-11-18', 'primeira exposição individual em 2027; inscrições gratuitas vão até 30 de janeiro. O resultado será divulgado em 15 de março de 2027.', '2027-01-30'],
  ['Museu da Cidade', '', 'Edital de Artes Visuais A partir do dia 25 de novembro a 19 de janeiro de 2027 o Museu da Cidade de São Paulo (MCSP) torna público a segunda edição do Edital de Artes Visuais', '2027-01-19'],
  ['assunto no meio', '2026-10-01', 'As inscrições para a residência artística vão até 7 de novembro.', '2026-11-07'],
  ['inglês, open until', '2026-11-26', 'Free to apply Programme: Open until Dec 9, 2026 · up to 180 projects · biennial in 2027', '2026-12-09'],
  ['inglês, residency', '2026-12-08', 'Residency: Jul 4 - Aug 15, 2027 · up to 10 stipendiaries. Deadline: 15 December 2026', '2026-12-15'],
  ['inglês, apply by', '2026-12-05', 'Exhibition: Apr 24 - May 9, 2027 · Apply by January 31', '2027-01-31'],
  ['com barra', '2026-11-20', 'Inscrições: 01/12/2026 a 18/01/2027. Resultado: 10/02/2027', '2027-01-18'],
  ['só resultado', '2026-11-20', 'O resultado sai em 10 de fevereiro de 2027.', null]
];
let f = 0;
C.forEach(([n, ref, t, q]) => { const r = acharPrazo(t, ref); if (r !== q) { f++; console.log('FALHOU ' + n + ': leu ' + r + ', era ' + q); } });
console.log(f ? f + ' caso(s) falharam.' : 'Todos os ' + C.length + ' casos passaram.');
process.exit(f ? 1 : 0);
