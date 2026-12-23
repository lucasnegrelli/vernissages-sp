/* escolhas.js — "Cinco para ver": a seleção semanal, assinada pelo Vernissages SP (nunca por uma pessoa).
   Troca sozinha toda quinta. t = começo do título no dados.js, v = casa. A frase diz por que ir e só usa fato já
   conferido na agenda. Mostra encerrada sai sozinha; com menos de 3, a seção some. Uma mostra não volta a ser escolhida. */
(function (raiz) {
const ESCOLHAS = [
  { de: '2026-12-23', itens: [
    { t: 'Ainda quero mergulhar', v: 'Almeida & Dale | Millan', por: 'Ferro e cobre torcidos em peças que vão do tamanho da mão ao de uma árvore.' },
    { t: 'Casa María Lionza', v: 'MASP', por: 'Um pavilhão em dezesseis cores montado no Vão Livre, com mosaico e pintura à mão.' },
    { t: 'Troca de segredos', v: "Fortes D'Aloia & Gabriel — Galeria", por: 'Louça quebrada de feira de usados vira escultura.' },
    { t: 'O enigma da pedra', v: 'Gomide&Co', por: 'Grutas e paisagens noturnas, na primeira individual de Nilda Neves na galeria.' },
    { t: 'Uma Obra: Pintura sem fim', v: 'Pinacoteca de São Paulo', por: 'Aqui pode mexer: o público refaz a pintura com centenas de peças de feltro.' } ] },
  { de: '2026-12-31', itens: [
    { t: 'Fernando Lemos', v: 'IMS Paulista', por: 'Setenta anos de foto, desenho e poesia, em cerca de 400 itens.' },
    { t: 'Rosa Elena Curruchich', v: 'MASP', por: 'Mais de 80 pinturas pequenas, na primeira mostra da artista guatemalteca no Brasil.' },
    { t: 'Marlene Barros', v: 'CCBB São Paulo', por: 'Bordado e crochê para discutir quem inventou a feminilidade.' },
    { t: 'Dança para montanhas', v: 'A Gentil Carioca SP', por: 'A estreia de Diego Kohli no Brasil, com telas feitas a partir de uma residência.' },
    { t: 'Jacqueline Humphries', v: 'Auroras', por: 'A primeira vez de Humphries no Brasil, ao lado de três artistas do ateliê dela.' } ] },
  { de: '2027-01-07', itens: [
    { t: 'Amarelinha', v: 'Almeida & Dale | Millan', por: 'Alice Shintani leva a pintura para o piso, com uma amarelinha de fita de demarcação.' },
    { t: 'A pintura em movimento', v: 'Galeria Nara Roesler', por: 'Julio Le Parc, Lucia Koch e Heinz Mack na mesma sala.' },
    { t: 'História Natural', v: 'Centro Cultural FIESP', por: 'Os móveis do Estúdio Campana, de graça, na Paulista.' },
    { t: 'Diáfana', v: 'Museu Judaico de São Paulo', por: 'Seis décadas de Gretta Sarfaty entre fotografia, performance, vídeo e pintura.' },
    { t: 'As sete voltas', v: 'Sesc Parque Dom Pedro II', por: 'O rio Tamanduateí inaugura a unidade nova do Sesc no centro.' } ] },
  { de: '2027-01-14', itens: [
    { t: 'O que fica depois que o azul', v: 'Galeria Luisa Strina', por: 'Um azul tirado de flor, que vai mudando de cor com os anos.' },
    { t: 'Mezanino', v: 'Gomide&Co', por: 'Paisagens dos anos 1950 e 1960 de um pintor que nunca tinha tido mostra só dele no Brasil.' },
    { t: 'Lady Snowblood', v: "Fortes D'Aloia & Gabriel — Galpão", por: 'Sarah Morris pinta o Brasil a partir das empresas: banco, cerveja, mineração.' },
    { t: 'Le Amazzoni', v: 'Galeria Leme', por: 'Fotografias de escultura antiga impressas direto na pedra.' },
    { t: 'Kansai Noguchi', v: 'Mendes Wood DM', por: 'Cerâmica de tradição japonesa ao lado de sol, lua e estrelas.' } ] },
  { de: '2027-01-21', itens: [
    { t: 'O Avesso', v: 'Mazzucchelli Cardoso', por: 'Kim Gordon pintora, em dupla com as telas rasgadas de Valentina Liernur.' },
    { t: 'Sequência ritmada', v: 'Galeria Vermelho', por: 'Corte de cabelo como desenho, nas fotografias de Melissa de Oliveira.' },
    { t: 'Netso Terego', v: 'Galeria Aura', por: 'A primeira individual de Ziel Karapotó em São Paulo, a partir dos rituais do seu povo.' },
    { t: 'Tomie Ohtake – O sol daqui', v: 'Instituto Tomie Ohtake', por: 'Cerca de 100 pinturas de Tomie, em mais de seis décadas de trabalho.' },
    { t: 'Jesús Soto', v: 'MASP', por: 'Quatro décadas do venezuelano que virou nome da arte cinética.' } ] }
];
const ate = i => new Date(Date.parse((ESCOLHAS[i + 1] ? ESCOLHAS[i + 1].de : new Date(Date.parse(ESCOLHAS[i].de + 'T12:00Z') + 7 * 864e5).toISOString().slice(0, 10)) + 'T12:00Z') - 864e5).toISOString().slice(0, 10);
/* seleção valendo no dia, já com a mostra ligada; expos = DATA.expos */
function escolhasDe(iso, expos) {
  const i = ESCOLHAS.findIndex((s, k) => iso >= s.de && iso <= ate(k)); if (i < 0) return [];
  return ESCOLHAS[i].itens.map(x => ({ ...x, k: expos.findIndex(e => e.v === x.v && e.t.startsWith(x.t)) })).filter(x => x.k >= 0 && (!expos[x.k].fim || expos[x.k].fim >= iso));
}
const fimDaFila = () => ate(ESCOLHAS.length - 1);
if (typeof module !== 'undefined' && module.exports) module.exports = { ESCOLHAS, escolhasDe, fimDaFila };
else raiz.escolhasDe = escolhasDe;
})(typeof window !== 'undefined' ? window : globalThis);
