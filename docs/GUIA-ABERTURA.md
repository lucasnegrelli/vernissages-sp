# Na abertura: o que filmar e o que mandar (30/11/2026)

Uma abertura por semana. Meia hora de trabalho, celular na vertical, 4K ou 1080p, sem zoom digital. Limpa a lente.

## As cinco tomadas (8 segundos cada, celular parado ou andando devagar)
1. **A porta.** Da calçada para dentro, atravessando a entrada. É o começo do Reel.
2. **A sala cheia.** Gente e obra no mesmo quadro. É o que falta no perfil.
3. **Uma obra inteira.** De frente, sem gente na frente, parado 8 segundos.
4. **O detalhe.** A mesma obra de perto: textura, borda, pincelada.
5. **Uma pessoa olhando.** De costas ou de lado, sem rosto reconhecível. Se o rosto aparecer, pede antes.

Mais: uma foto da etiqueta de parede (título, ano, material) e uma da fachada.

## Antes e depois
- Pede para a galeria na chegada: "posso filmar para o Vernissages SP?". Se for artista presente, pede uma frase de 10 segundos: "o que você quer que a pessoa olhe primeiro?".
- Story na hora: uma tomada, marcando a casa e o artista. Sem texto por cima da obra.
- Segue e comenta a casa e o artista no mesmo dia.
- Me manda os vídeos numa pasta do projeto (`SOCIAL/video-AAAA-MM-DD/`). Eu monto o Reel, a capa e a legenda.

## O Reel que sai disso
20 segundos. Porta, sala, obra inteira, detalhe, sala. Som da própria abertura. Nome do artista na capa e na primeira linha. Nada de cartela antes da imagem.

## Liberar as métricas de envio e salvamento
Precisa ser feito pelo Lucas, porque envolve login e token.
1. developers.facebook.com, Meus apps, o app usado no Vernissages.
2. Menu Instagram, "API setup with Instagram login".
3. Em permissões, adicionar `instagram_business_manage_insights`.
4. Em "Generate access tokens", gerar de novo para @vernissagessp e aceitar a permissão nova.
5. No GitHub, repositório vernissages-sp, Settings, Secrets and variables, Actions: atualizar `IG_TOKEN_VERNISSAGESSP` com o token novo.

O `metricas.js` já está pronto: no dia seguinte o `metricas/RESUMO.md` mostra alcance, salvamento e envio.
Fonte: developers.facebook.com/docs/instagram-platform/insights

## Meta até 31/01/2027
- Piso: 200 seguidores. Alvo: 300.
- Um comentário por post, em média. Hoje é zero.
- Dez comentários nossos por dia (`node engajar.js --dia`) e uma abertura por semana.
