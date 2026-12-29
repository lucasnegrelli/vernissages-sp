'use strict';
/* revisar-post.js: o que flopou no feed (pedido do Lucas, 29/12/2026). Com 48 horas ou mais, até 1 curtida, nenhum comentário,
   nenhum salvo e nenhum envio, o post entra na lista de arquivar. A API do Instagram não arquiva: quem arquiva é uma sessão, no navegador. */
function flopou(m, agora = Date.now()) {
  if (m.tipo !== 'FEED' && m.tipo !== 'REELS') return false;
  return agora - Date.parse(m.quando) >= 1728e5 && m.curtidas != null && m.curtidas <= 1 && !m.comentarios && !m.salvos && !m.envios;
}
module.exports = { flopou };
