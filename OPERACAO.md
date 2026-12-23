# OPERACAO.md — como o Vernissages SP roda sozinho

Fonte única da rotina. **A operação virou quase toda GitHub Actions em
31/08/2026** — o que restou de agente não repete nada deste arquivo.

| o quê | quando | quem roda | onde ajustar |
|---|---|---|---|
| Destaque do dia + limpeza + publicação | todo dia 03:00 UTC | `diaria.yml` (Action) | [Parte 1](#parte-1--rotina-diária) |
| Regenera acervo, páginas, sitemap | push em `dados.js` + 14:00 UTC | `build.yml` (Action) | — |
| Espelha imagem externa pra `img/` | push em `dados.js` | `espelhar-imagens.yml` (Action) | — |
| **Radar** — mostra nova, data divergente, `fim:null`, **e edital/chamada aberta** | sábado 08:12 UTC | `radar.yml` → abre issue `radar` | `radar-fontes.js` + `radar-editais.js` |
| **Mostras nos sites oficiais** — lê o site de cada casa e a lista do Sesc, inclui mostra e completa encerramento | todo dia 09:17 UTC | `sites-mostras.yml` → commita + issue única `sites-mostras` | `sites-mostras.js` + `radar/fontes-mostras.json` (`auto` libera a casa, `fotos` libera a imagem) |
| **Saúde dos robôs** — uma issue só (`saude`) com o que está quebrado; é o primeiro lugar para olhar | todo dia 15:30 UTC | `saude.yml` | `saude.js` |
| **Fotos leves** (`img/p`, `img/g`) | junto do espelhamento + 10:40 UTC | `espelhar-imagens.yml` | `miniaturas.js` |
| **Cinco para ver** — seleção semanal escrita com antecedência, assinada Vernissages SP | troca sozinha toda quinta | — | `escolhas.js` + `escolhas.test.js` (a issue `saude` avisa quando a fila está acabando) |
| **Horário das casas** | à mão, quando a casa muda | — | `horarios.js` + `horarios.test.js` |
| **Garimpo de imagens** | sábado 09:00 UTC | `imagens.yml` → abre issue `garimpo` | `descobrir-imagens.js` |
| **Caçador de imagens** | sexta 12:00 UTC | `cacar-imagens.yml`: acha, Claude olha as folhas, `check.js` aprova, commita | `cacar-imagens.js` + `.github/prompts/cacar-imagens.md` |
| **Manutenção do `dados.js`** — lê as issues, confere, edita, publica | domingo 13:17 UTC | rotina de nuvem `vsp-semana` | [Parte 2](#parte-2--rotina-de-domingo) |
| Lote de social da semana | — | **manual, por enquanto** | [Parte 2](#parte-2--rotina-de-domingo) / `COMOGERAR.md` |

Regra que vale para tudo mora em [Parte 3](#parte-3--vale-para-as-duas).

A rotina de nuvem se gerencia em **https://claude.ai/code/routines** (ligar,
desligar, rodar na hora, ver log). Ela **não tem navegador** — usa `WebFetch`; o
julgamento visual ("é obra ou cartaz?") continua sendo do Lucas, ao revisar as
issues.

---

## O que mudou em 31/08/2026 — e por quê

**As tarefas `vsp-site` e `vsp-semana` do Claude Cowork foram apagadas.** Elas
rodavam num ambiente sem credencial de git (o `push` morria em "could not read
Username" toda vez) e com um navegador que recusava metade das navegações por
falta de aprovação de domínio. Duas coisas que o GitHub Actions não tem: lá o
`GITHUB_TOKEN` do job publica, e o Chrome do runner não tem parede de domínio.

Então:

- **A diária** já era `diaria.yml` desde 26/08. A `vsp-site` só duplicava,
  falhava no push, e deixava `index.lock` órfão que travou o domingo em 30 e
  31/08. Apagada, sem substituto — a Action basta.
- **A varredura** virou `radar.yml` (`radar-fontes.js`): lê o JSON-LD da página
  de SP do **Arte Que Acontece** (~60 mostras com nome, datas, endereço), casa
  com os venues do `dados.js`, abre o site de cada casa nova pra confirmar o
  título, audita `fim: null` antigo, e **abre uma issue** — não escreve no
  `dados.js`. Ocula fica de fora (bloqueia bot). Guia das Artes e o cruzamento
  de **horário de sábado** ainda faltam.
- **A aplicação** do que a issue traz virou a rotina de nuvem `vsp-semana`, que
  eu consigo gerenciar: ela confere cada linha na fonte primária, edita o
  `dados.js`, roda o `check.js`, commita e empurra direto na `main` — rotina de
  nuvem já vem com acesso ao repo, sem PAT.
- **O social** (`planejar.js` + `semana.js`) segue **manual** até a linha
  editorial ser refeita. Não migrou de propósito: mexer nela agora seria
  retrabalho.

O que ainda pede olho humano, e só isso: revisar as duas issues de sábado
(carimbar o que está certo), olhar as 3–8 imagens novas da semana, escrever a
curadoria de `rima`/`aproximacao`, e a publicação no Instagram — que é manual
para sempre, de propósito.

---

## Por que este arquivo existe, e por que continua sendo um só

Até 19/08/2026 a operação estava em três tarefas (`agenda-vernissages-sp`,
`vernissages-varredura-semanal`, `vsp-social-diario`) que repetiam entre si,
quase palavra por palavra, como ler a base, como validar, como publicar e o que
fazer ao falhar. Mudar uma regra exigia editar três arquivos, e quando alguém
esquecia um, as tarefas passavam a discordar.

Em 24/08 tudo virou **uma** tarefa. Funcionou, mas ela carregava a decisão da
peça de social todo dia — e decisão de design tomada durante a execução foi o
que gerou refação atrás de refação.

Em 30/08 a operação foi separada de novo, **em duas**, por um motivo diferente
do de agosto: agora as duas fazem coisas genuinamente distintas, e o social
virou lote semanal determinístico (`PLANO.json` + `semana.js`). O que **não**
mudou é a lição: **um runbook só.** Se uma regra vale para as duas, ela mora na
Parte 3.

## Mapa de quem manda em quê

| Assunto | Arquivo |
|---|---|
| Sequência operacional, publicação, falha, resumo | **este arquivo** |
| Como gerar o social em lote, paletas, filtro, plano | `COMOGERAR.md` |
| O banco de ideias que a rotação consome | `REPERTORIO.json` |
| O que sai em cada dia da próxima semana (**gerado**) | `PLANO.json` |
| Que ideia saiu em que dia, para não repetir | `SOCIAL/USADAS.json` |
| Regras de dado que reprovam publicação | `check.js` |
| Voz e vocabulário proibido | `ESTILO.md` |

Conflito entre eles: `check.js` ganha de tudo (é executável), depois `ESTILO.md`,
depois este arquivo. Divergência encontrada vai no resumo — não se contorna.

**`EDITORIAL.md` foi apagado em 10/09** (descrevia os formatos antigos —
carrossel, destaque, nota, lembrete). O que cada peça diz agora está no
`REPERTORIO.json`; como é construída, no `POSTS.md` (esse continua, v2, atual).

## Ambiente

- Pasta de trabalho **é** o clone: `C:\Users\lucas\Desktop\Negrelli\Artes\VernissagesSP`
- `gh` autenticado como `lucasnegrelli` — `git push` funciona direto
- `main` rastreia `origin/main`. Se voltar a reclamar de "no tracking
  information", rode `git branch --set-upstream-to=origin/main main` e siga
- Node 20+; `.render/` tem puppeteer-core e sharp instalados
- `SOCIAL/`, `LOGO/`, `PENDENTE/` e `MAPA_GALERIAS.psd` estão fora do versionamento

## Quem mais escreve no repositório

Três workflows empurram para `main` sozinhos:

| Workflow | Dispara quando | O que faz |
|---|---|---|
| `Espelhar imagens` | push que mexe em `dados.js` | baixa `img` externa pra `img/` e reescreve o campo |
| `Gerar acervo e paginas` | push em `dados.js`/`gerar.js`, e 11h de SP | regenera `acervo.json`, `m/`, `a/`, `arquivo.html`, `sitemap.xml` |
| `valida dados.js` | todo push e todo PR | roda `check.test.js` e `check.js`; não escreve nada |

Os dois primeiros commitam, então **o clone local fica atrás minutos depois do
seu próprio push** — por isso toda rotina começa por `git pull --rebase`.

**Nunca edite à mão `acervo.json`, `sitemap.xml`, `m/` ou `a/`.** São gerados.

---

# PARTE 1 — Rotina diária

**Hoje é o workflow `.github/workflows/diaria.yml`**, todo dia 03:00 UTC, sem
depender de máquina ligada. O que está descrito aqui é a lógica que o
`destaque.js` + o `check.js` implementam — se o texto e o script divergirem, o
script está certo. Ninguém roda isto à mão; se precisar forçar, é **Run
workflow** na aba Actions.

Três fases: **D0** sincronizar, **D1** destaque do dia, **D2** validar e
publicar. Não toca em social.

## D0 — sincronizar

```
cd C:\Users\lucas\Desktop\Negrelli\Artes\VernissagesSP
git pull --rebase
```

Conflito no pull: **pare** e relate FALHOU com o arquivo em conflito. Nunca
resolva conflito de `dados.js` no automático — os workflows também empurram
para main e um merge errado apaga mostra.

Leia `dados.js` do disco. Se `atualizado` estiver 2 dias ou mais atrasado, a
rotina esteve parada — diga isso em negrito no resumo.

## D1 — destaque do site

```
node destaque.js --seco     # mostra a escolha e a nota, sem escrever
node destaque.js            # escreve foco, destaques e atualizado
```

O script faz a fase inteira. O que está escrito abaixo é o que ele implementa —
se os dois divergirem, **o script está certo e este texto está velho**, porque
é ele que roda todo dia.

Exclua: toda chave já em `destaques` em qualquer outro dia (inclusive dia
futuro); a mostra que está no `foco` agora; toda mostra cujo venue esteve em
foco nos últimos 7 dias. Venue é comparado **literal**, igual ao `E20`:
`Mendes Wood DM` e `Mendes Wood DM — Casa Iramaia` são casas distintas para a
regra. O script avisa quando são a mesma casa, e segue.

**Só é elegível expo com `img` e `cred`**, e sem `cartaz: true`.

Entre as elegíveis, a data **agrupa** e a nota **ordena**. Grupos: abre hoje,
abertura na semana, abertura no mês, resto. Dentro do grupo ganha a nota
editorial mais alta.

A nota sai toda do `dados.js` — nada de rede, nada de estimativa de público.
Seis critérios, e o `--seco` imprime cada um com o motivo:

| critério | peso | por quê |
|---|---|---|
| fecha logo | até +34 | o leitor perde se não vir agora |
| casa fora de cartaz | até +30 | 91 casas no mapa; sem isso a home vira vitrine de cinco |
| assinatura | até +22 | individual e curadoria assinada rendem texto e busca |
| fato no campo `d` | até +12 | continua a escala do `A07` |
| imagem | −14 a +10 | ajuste, não critério: `vista` perde, card de rede social perde |
| tipo de casa | até +8 | independente não tem imprensa própria; instituição tem |

Os pesos são chute calibrado, não lei. Discordar do resultado se faz mexendo
neles no `destaque.js`, não escolhendo na mão.

Se todas as elegíveis estiverem com `A07`, publique mesmo assim — é dívida de
varredura, não de hoje.

Sem candidata: mantenha o `foco`, não commite, e relate **SEM CANDIDATA**
listando os títulos barrados por falta de imagem.

Atualize `foco` e `destaques` apontando para a **mesma** mostra (o validador
confere) e insira `{d:"<hoje>",k:"<t>|<v>"}` na primeira posição de `destaques`.

Limpeza: remova expos com `fim` há mais de 7 dias, remova editais vencidos,
ponha `atualizado` = hoje.

## D2 — validar e publicar

```
node check.js
```

REPROVADO → corrija e rode de novo. **Nunca commite "pra ver se passa".**

Aprovado:

```
git add -A
git commit -m "<mensagem>"
git push origin main
```

Sem novidade, sem commit. Confirme que o workflow "valida dados.js" ficou verde
em https://github.com/lucasnegrelli/vernissages-sp/actions.

## Resumo da diária

3 a 5 linhas, começando com **PUBLICADO** (com o hash), **SEM CANDIDATA** (com
os títulos) ou **FALHOU**. Uma linha por fase que rodou.

---

# PARTE 2 — Rotina de domingo

**Duas coisas separadas hoje:**

1. **Manutenção do `dados.js`** — a rotina de nuvem `vsp-semana`, domingo 13:17
   UTC. Lê as issues `radar` e `garimpo` (abertas no sábado pelas Actions),
   confere cada linha na fonte primária, edita, roda `check.js`, empurra. É a
   S1 abaixo, sem o trabalho braçal de abrir agregador — isso o `radar.yml` já
   fez. Gerenciável em claude.ai/code/routines.
2. **Lote de social da semana** — a S2/S3 abaixo. **Manual, por enquanto**,
   rodada pelo Lucas na máquina local até a linha editorial ser refeita.

Falha numa fase não cancela as outras.

## S1 — varredura (o que a rotina de nuvem faz)

O `radar.yml` (sábado) já abriu agregador e cruzou com o `dados.js`. A issue
`radar` tem duas partes: **fontes** (mostra nova, divergência de data, `fim:
null` antigo, casa não mapeada) e **editais** (chamada/residência/prêmio que a
base não tem, com o prazo lido do texto). A issue `garimpo` tem propostas de
imagem.

O trabalho da rotina de nuvem é **confirmar e aplicar**, não varrer:

- Cada mostra nova ou data divergente: abrir a página da própria casa
  (`WebFetch` no `site` do venue) e conferir título, datas e cidade. O radar já
  dá um palpite no campo "na fonte:". Só entra no `dados.js` o confirmado, com
  um fato conferível no campo `d`.
- `fim: null` antigo e "pode ter encerrado": abrir a página, remover se
  encerrou, preencher `fim` se ganhou data.
- Casa não mapeada: **só relatar**, não adicionar venue.
- **Edital "possível novo":** abrir o link, confirmar na fonte oficial o
  **prazo**, quem pode se inscrever, a taxa e se cabe a artista com atuação em
  SP (nacional entra, prêmio já entregue não). Só então preencher o snippet do
  `const EDITAIS` — `prazo` só entra confirmado. Prazo já vencido: ignorar. O
  `check.js` (E21) tira do site o edital cujo `prazo` passou; a rotina não
  precisa limpar à mão.

O que a rotina de nuvem **não** alcança e continua manual/pendente: **horário de
sábado** (o `radar` ainda não cruza isso), venue que só divulga no Instagram
(`captar.js`), e vetar casa nova pro diretório.

Referência do rodízio, se precisar priorizar à mão: `node radar.js` escreve
`PENDENTE/RADAR.md` com a fila (quem nunca teve mostra registrada primeiro).

### O rodízio tem duas velocidades — mudou em 25/08/2026

A fila era única: 91 casas, dez por domingo, cada uma a cada nove semanas. Isso
é tarde demais para galeria e desperdício para instituição, e o número que
prova está na própria base — a mediana é de **42 dias em cartaz numa galeria
contra 141 numa instituição** (o painel *O panorama*, no site, mostra isso ao
vivo). Visitar a Pinacoteca de seis em seis
semanas devolve a mesma mostra três vezes; visitar uma galeria de nove em nove
perde a mostra inteira.

Agora cada casa tem ciclo próprio (`CICLO` no `radar.js`): **42 dias** para
galeria, híbrido e feira, **141** para institucional. A fila ordena por
*atraso relativo ao ciclo da própria casa*, não por data absoluta. Mesmo teto
de páginas, cobertura muito maior.

**Empate na fila desempata pelo atraso absoluto**, depois por ordem alfabética.
(Até 31/08 o desempate era pela zona mais votada na enquete "Que região cobrir"
do rodapé. A enquete saiu — vivia com 1 voto e devolvia pouco; no lugar entrou
"A cidade em números", que não coleta nada. O desequilíbrio que a enquete
tentava medir — 50 espaços na Zona Oeste, 1 na Leste — continua visível ali,
como fato, sem depender de voto.)

O `RADAR.md` agora fecha com a conta explícita: cada casa de ciclo C exige 7/C
visitas por semana, e a soma diz se o teto basta. Em 25/08 a demanda era
**12,4 visitas por semana contra teto de 10** — ainda faltam 2,4. As duas
velocidades reduziram o buraco; não o fecharam. O resto vem do envio das casas.

### Espaço que só divulga no Instagram

**Raspar Instagram é permitido desde 25/09/2026.** A regra antiga ("perfil
exige login e o runbook proíbe raspar") caiu no dia em que a A7MA abriu
"Passeio Noturno" anunciada só no Instagram — site parado desde 2023 — e
nenhuma varredura viu. Em 25/09 eram 36 das 124 casas sem site nenhum;
nasceu com o recorte `soIG: true`, uma vez por semana.

29/09/2026: escopo ampliado de `soIG` (18 casas) para **toda casa com `ig`**
no dados.js (78 casas). Motivo: o pipeline já sabia completar `img` de
mostra existente sem foto (passo 3 do prompt), mas só via posts das 18
soIG. O cartaz.js (formato tipográfico sem foto) deixou visível quanto
faltava foto de obra em mostras de casas que TÊM site — a raspagem semanal
virou também fonte de imagem, não só de descoberta de mostra invisível.

**Como roda.** `.github/workflows/instagram.yml`, toda quarta às 08h de SP:

1. `instagram.js` busca os posts dos últimos 10 dias de cada casa com `ig`
   pelo Apify (actor `apify/instagram-post-scraper`, segredo `APIFY_TOKEN`)
   e escreve `PENDENTE/INSTAGRAM.md`. Pula post já processado
   (`INSTAGRAM-VISTOS.json`, versionado).
2. O Claude Code lê as legendas com o prompt `.github/prompts/instagram.md`,
   decide o que é mostra nova ou completa `img`/`fim`/`a` de mostra já
   existente, e escreve no `EXPOS`.
3. `espelhar.js` roda no mesmo job — URL do CDN do Instagram expira em
   horas — e o `check.js` é o portão. Reprovou: nada é commitado e os posts
   voltam na semana seguinte.

**Por que Apify e não direto.** Testado em 25/09: a rota do próprio
Instagram devolveu 429 deslogado e 429 logado. Raspar direto exigiria a
sessão de uma conta, e quem leva o bloqueio é a conta. O Apify usa proxy
dele e não encosta em conta nenhuma. Custo: US$ 2,70 por 1.000 posts; com
78 perfis o teto é ~2,7 mil posts/mês se todos postassem o máximo toda
semana, na prática bem menos — ver instagram.js para a conta. Apertou o
crédito grátis: baixe `--por-perfil` antes de cortar escopo.

**Pôr ou tirar uma casa da raspagem:** basta ter (ou não) `ig` no venue do
dados.js — não depende mais de `soIG`. `soIG: true` continua existindo só
para marcar, informativamente, a casa cuja agenda só existe no Instagram
(sem site, site parado, domínio expirado); não controla mais quem entra na
raspagem. Perfil que aparece em "Perfis que não abriram" no resumo do job
teve o handle trocado: corrija o `ig`.

**Na mão continua valendo.** Para um post específico, fora da rodada:

```
node captar.js --venue "A7MA Galeria" --texto post.txt
```

Ele devolve a linha pronta do `EXPOS` e **declara o que não conseguiu ler**
em vez de chutar: título, datas, artistas, e o aviso de ano quando a
legenda não traz o ano — que é o erro clássico em mostra que atravessa a
virada. Não abre Instagram, não baixa nada.

**Imagem do Instagram oficial da própria casa pode.** É a mesma postura que
o `espelhar.js` já aplica ao site da galeria: cópia local, crédito
obrigatório no campo `cred`, arquivo apagado de `img/` e entrada revertida
se a casa pedir remoção. Sem exceção. Na mão:

```
node captar.js --venue "A7MA Galeria" --texto post.txt \
    --img "<url da imagem>" --cred "Foto Fulano / Cortesia A7MA"
node espelhar.js
```

**Rode o `espelhar.js` no mesmo dia.** URL de CDN do Instagram é assinada e
expira em horas.

Duas coisas que não mudam: **nunca chutar autoria de foto** — se o post não
nomeia o fotógrafo, o padrão é `Cortesia <casa>` —, e **olhar a imagem**,
porque cartaz e vista de sala passam em peso e dimensão. Cartaz não entra;
sendo parede e não obra, marque `vista: true`.

Sem imagem a mostra entra na agenda e no mapa normalmente, e só fica fora dos
formatos que mostram obra — comportamento correto, não falha.

**O formulário "Divulgue sua abertura"**, no pré-rodapé do site, continua
sendo a outra via: ao passar por uma casa sem canal, mande o link do
formulário para o perfil.

Encare o número. Em 20/08 eram 36 das 91 casas sem uma única mostra registrada,
e não só espaço independente: Almeida & Dale, Choque Cultural, Kogan Amaro e
Galeria Lume estavam na lista. Com 91 casas e teto de 10 sites, cada venue é
visitado a cada nove semanas, e mostra de galeria dura seis a oito. **O rodízio
é mais lento que o ciclo das exposições.** Ou o mapa encolhe, ou as casas passam
a mandar a abertura.

Agregadores: `artequeacontece.com.br/eventos/categoria/sao-paulo/AAAA-MM/`,
`ocula.com/cities/brazil/sao-paulo-art-galleries/exhibitions/`,
`guiadasartes.com.br/sao-paulo/sao-paulo/exposicoes`.

**Sempre confirme a cidade** — galeria com filial fora de SP aparece nos
agregadores como se fosse daqui.

Instagram (checagem na mão, fora da rodada semanal): priorize `tipo: hibrido` e independentes (Mata Lab, Auroras, Massapê,
Ateliê397, Aparelha Luzia, Espaço República, Galeria Café, Ateliê Fidalga,
Galeria Metrópole, GRUTA, HOA, Sé Galeria, Casa do Povo). URL de imagem do CDN do Instagram expira em horas: só use
se o `espelhar.js` rodar no mesmo dia.

### Imagens — a parte que mais importa

**A ordem de busca mudou em 24/08.** Ela era "site oficial → release → matéria
(`og:image`) → Instagram", e na prática o `og:image` virou a fonte padrão, por
ser o primeiro lugar onde qualquer raspador olha. Resultado medido: **26 das 33
mostras em cartaz estavam em 1200×630**, que é o card de preview de link, não
reprodução de obra.

Ordem correta:

1. **Viewing room ou página da obra** no site do venue.
2. **O lightbox da página da mostra.** Comprovado na Gomide&Co: o `og:image`
   dava 1200×630 e o link de ampliar dava a **mesma imagem em 2400×1601**.
3. **Press kit ou release.**
4. **`og:image`** — só se não houver nada acima.

`node descobrir-imagens.js` já faz essa ordem sozinho e mede cada candidata.
Para auditar uma casa: `node descobrir-imagens.js --testar-url <url>`.

**Régua:** 1600 px de largura é o piso para recorte fechado. `check.js` acusa
`A08` (medida de card social) e `A09` (largura curta). Nenhum trava publicação —
travam formato.

**Abra a URL e olhe a imagem.** Nenhuma conta automática distingue obra de
cartaz: em 24/08 a mostra do Coletivo Poíesis estava com o flyer da exposição no
campo `img`, com peso e dimensão de sobra.

Preencha `cred` com o crédito exato. Se a fonte só diz "Divulgação", use
"Divulgação". **Nunca invente autoria.**

**E marque `vista: true` quando a imagem for da parede, não do trabalho.** Você
acabou de abrir a imagem para olhar; é o único momento em que essa informação
existe. Sem a marca, ela se perde e a `aproximacao` de terça amplia o piso de
madeira da galeria. Instituição publica quase só vista de sala — em 24/08, sete
das nove imagens novas eram vista.

**Aprendido em 24/08:** o `og:image` de instituição costuma ser o **cartaz**,
com o letreiro da mostra impresso sobre a obra. MASP e Pinacoteca publicam as
vistas em alta numa galeria abaixo do texto de apresentação, com fotógrafo
nominal. A Pinacoteca ainda serve dois arquivos por foto: a listada vem com
sufixo de medida (`-1024x607`) e a original, sem sufixo ou com `-scaled`, é
bem maior — uma foi de 1024 para 2560 px só tirando o sufixo.

### Um fato conferível por mostra

**Toda mostra precisa de um dado concreto no campo `d`** — um número, um
período, um material, uma curadoria assinada. O modelo está no `ESTILO.md`:
*"48 trabalhos realizados entre 1974 e 1981, no Chile sob a ditadura militar"*.
O `check.js` acusa com `A07`.

Onde procurar: a página da própria mostra no site do venue (quase nunca linkada
na home — busque pelo nome); a aba de textos críticos; e, se não achar,
**os agregadores**, que frequentemente publicam o release inteiro.

Agregador serve como **fonte de fato**, nunca como fonte de link sem
conferência: em 20/08 o Arte Que Acontece anunciava `hoatour.art` como site da
HOA, e o domínio tinha caído e servia um cassino.

Nesta fase não toque em `foco` nem em `destaques`: são da diária.

### Lacunas conhecidas, para atacar aqui

- **Horário de sábado: 5 casas de 37.** É a informação mais crítica do dia de
  maior movimento e a maior lacuna da base.
- **Mostra sem data de fim.** Duas em 10/09. Sem `fim` a mostra fica "em cartaz"
  para sempre (a limpeza da diária só olha `fim`) e fora do painel *O panorama*.
- **35 casas nunca cobertas, 10 frias.** `node radar.js` dá a fila.
- **Editais.** A issue `radar` agora traz chamadas possivelmente abertas — ver o
  bloco de editais na S1.

## S2 — o lote de social da semana

Leia `COMOGERAR.md` inteiro antes. Depois:

```
node planejar.js --seco   # mostra o plano da semana, sem escrever
node planejar.js          # escreve o PLANO.json a partir do REPERTORIO.json
node semana.js --seco     # confere o que falta, sem gerar imagem
node semana.js            # gera
```

**O `planejar.js` entrou em 30/08/2026** e é o que impede a rotina de publicar
a mesma semana para sempre. Ele sorteia do `REPERTORIO.json` (~57 ideias)
respeitando um descanso de 35 dias por ideia, garante uma `rima` e uma
`aproximacao` por semana, dá a `deriva` ao sábado e não repete paleta em dias
seguidos. Desde 13/09 o `semana.js` também confere `USADAS.json` (ideia) e
`POSTADAS.json` (mostra) antes de gerar — e **aborta** se o plano repete uma
ideia dentro do descanso, a não ser que venha `--forcar`. Isso pega o plano
editado à mão, que antes furava a memória.

O `PLANO.json` **é gerado** — editar à mão funciona, mas se perde no próximo
`planejar.js`. Para mudar o repertório de vez, mexa no `REPERTORIO.json`.

Uma peça que falha não derruba as outras, e o relatório final diz o que falta.

**`rima` e `aproximacao` falham de propósito** quando não há config escrito à
mão: dependem de curadoria — qual par de mostras, qual obra, onde recortar. A
mensagem de erro diz o que escrever. Se você é a tarefa agendada e não o Lucas,
**não invente a curadoria**: relate as duas como pendentes e siga.

Os outros cinco montam sozinhos da base.

**Não repita paleta em dias seguidos.** Na semana de 24/08 cinco dos sete
formatos saíram em `escuro` e o feed virou uma mancha só.

## S3 — arquivar

As peças já saem em `SOCIAL/<MM>/<DD>/`. Falta:

- **`LEGENDAS.md`** em cada pasta, com a legenda do post e as **notas de
  apuração**: de onde veio cada dado, o que é inferência, o que foi corrigido à
  mão. É esse bloco que permite auditar o post depois.
- Uma linha por peça em `SOCIAL/HISTORICO-DESTAQUE-SOCIAL.md`.
- `node .render/comprimir.js` — lossless, mesmo nome, −72% na média.

## Resumo do domingo

4 a 8 linhas, começando com **PUBLICADO**, **SEM NOVIDADES** ou **FALHOU**.
Uma linha por fase: o que a varredura trouxe, quantas peças o lote gerou,
quais abortaram e por quê, o que ficou pendente.

---

---

## Caçador de imagens (26/10/2026)

**Por que existe.** Em 26/10 só 53% das mostras em cartaz tinham imagem que passasse na régua (37 de 70). A imagem
existia: o agregador que o radar lê traz capa e link de toda mostra, e o radar descartava. O garimpo antigo propunha
em markdown para o Lucas olhar uma a uma, e esse olhar era o gargalo.

**Como funciona (3 etapas, `cacar-imagens.yml`):**
1. `cacar-imagens.js` acha a mostra no agregador (Arte Que Acontece) e, se nada servir, no site da casa (motor do
   `descobrir-imagens.js`, com Chrome para site em JavaScript). Tenta a versão grande de cada miniatura (Artlogic
   `w_600` → `w_2600`, WordPress `-WxH`, `?w=`), mede, tira repetida (md5 já no feed) e monta uma **folha de contato
   numerada** por mostra em `PENDENTE/cacador/`.
2. Claude Code olha as folhas e escreve `PENDENTE/cacador/decisoes.json`, seguindo `.github/prompts/cacar-imagens.md`
   (obra x vista de sala x cartaz x retrato x logo; bate com a mostra?; crédito sem inventar).
3. `node cacar-imagens.js --aplicar` copia para `img/` (reduz acima de 2800 px), edita a linha no `dados.js` e roda o
   `check.js`. **Reprovou: desfaz tudo.** Dúvida real vira `"escolha": null` e fica no resumo: é o 1% do Lucas.

**Memória:** `acervo-imagens.json` (versionado) guarda, por mostra, os links (`aqa`, `site`, `oficial`), as candidatas
medidas e a escolhida. O link da página da mostra deixou de se perder.

**Armadilhas já vistas (não repetir):**
- Imagem **idêntica em duas mostras da mesma casa** é imagem genérica do site, não da mostra: `null`.
- Cartaz de **outra exposição** da mesma casa é o erro mais caro: na dúvida, `null`.
- Legenda que não prova qual foto descreve: crédito neutro `Cortesia <casa>`, nunca autoria chutada.
- Original de 8 a 10 mil px não entra no repo: o `--aplicar` reduz.
- `--faltantes` repete só o que ainda não tem candidata que sirva; `--so=trecho` testa uma mostra.
- Casa que pedir remoção: apagar o arquivo de `img/` e esvaziar `img` da mostra. Sem exceção.

# PARTE 3 — Vale para as duas

## O que NUNCA acontece sozinho

- **Postar no Instagram.** A publicação é sempre manual, feita pelo Lucas. As
  rotinas montam, arquivam e param.
- **Commitar sem `check.js` aprovado.**
- **Resolver conflito de merge em `dados.js`.**
- **Inventar dado.** Data, endereço, autoria e crédito só entram confirmados na
  fonte. Na dúvida: deixe de fora e diga no resumo.
- **Inventar curadoria.** Se um formato exige escolha humana e ela não existe,
  a peça não sai.

## Se falhar

Não termine em silêncio e não deixe trabalho só na memória. Salve o que foi
produzido em `PENDENTE/` com um `PENDENTE/LEIA.md` datado dizendo o que mudou,
por que falhou e como retomar. Não use a pasta de outputs — ela é efêmera.

Falha numa fase não cancela as outras.

## Nunca relate sucesso sem prova

Hash do commit, contagem de arquivos, saída do script. "Deu certo" não é
relatório.

## Orçamento de páginas externas

O teto era a defesa contra a parede de aprovação de domínio do navegador
embutido, que recusava metade das navegações numa execução agendada. **Isso
acabou:** a varredura mecânica agora é o `radar.yml`, que roda no GitHub Actions
com Chrome de verdade e nenhuma parede. O `radar-fontes.js --venues` já abre o
site das 91 casas todo sábado — a cobertura mecânica não tem mais teto.

O que sobra de teto vale só para o que a rotina de nuvem ainda faz na mão:

| Tarefa | Teto | Observação |
|---|---|---|
| `vsp-site`, qualquer dia | 0 | ela não abre nada; tudo vem do disco |
| `vsp-semana`, domingo | até 20 | confirmar na fonte o que as issues `radar` já apontaram + editais + perfis do `captar.js` |

O `radar.js` (fila de cobertura) subiu de 10 para 18 por rodada — a demanda
calculada da base é 12,4 visitas/semana, e a fila antiga não a cobria.

Estourou o teto: pare, entregue o que tem, relate o que faltou.
