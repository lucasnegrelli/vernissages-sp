/* ============================================================
   VERNISSAGES SP — ARQUIVO DE DADOS
   Edite este arquivo a cada nova divulgacao (nao mexa no index.html).
   ============================================================ */
window.DATA = (function(){
/* ================= VENUES =================
tipo: galeria | institucional | hibrido | feira · ~ = endereço aproximado
hibrido = loja-conceito, café, ateliê ou espaço independente que mantém
programa expositivo com curadoria e visitação pública (ex.: Mata Lab).
soIG:true = agenda só sai no Instagram (sem site ou site parado); entra na
raspagem semanal do instagram.js. */
const VENUES = [
{name:"Objeto Particular",ig:"objetoparticular",soIG:true,addr:"R. Gustavo Teixeira, 362",b:"Pacaembu",z:"Oeste",tipo:"galeria",lat:-23.5447,lng:-46.6685,ing:{g:true},info:"Espaço de exposições no Pacaembu."},
// --- Jardins / Cerqueira César / Jardim América / Jardim Paulista (Oeste) ---
{name:"Mazzucchelli Cardoso",ig:"mazzucchellicardoso",site:"https://www.mazzucchellicardoso.com.br",addr:"R. Barão de Capanema, 440",b:"Cerqueira César",z:"Oeste",tipo:"galeria",lat:-23.5617,lng:-46.6609,info:"Galeria em Cerqueira César. Abertura da mostra com a presença da artista."},
{name:"Galeria Luisa Strina",ig:"galerialuisastrina",site:"https://www.luisastrina.com.br",addr:"R. Padre João Manuel, 755",b:"Cerqueira César",z:"Oeste",tipo:"galeria",lat:-23.5646,lng:-46.6683,info:"Fundada em 1974, decana da arte contemporânea no Brasil. Alfredo Jaar, Cildo Meireles, Leonilson. Segunda a sexta, 10h–19h; sábado, 10h–17h."},
{name:"Galatea",ig:"galatea.art_",site:"https://galatea.art",addr:"R. Oscar Freire, 379",b:"Cerqueira César",z:"Oeste",tipo:"galeria",lat:-23.5622,lng:-46.6661,info:"Dois espaços nos Jardins (Oscar Freire e Padre João Manuel) e uma sede em Salvador. Arte brasileira moderna e contemporânea."},
{name:"Sardenberg",site:"https://sardenberg.co",addr:"Tv. Dona Paula, 134",b:"Higienópolis",z:"Centro",tipo:"galeria",lat:-23.5522,lng:-46.6599,info:"Galeria de arte contemporânea numa travessa de Higienópolis."},
{name:"Casa Triângulo",ig:"casatriangulo",site:"https://www.casatriangulo.com",addr:"R. Estados Unidos, 1324",b:"Jardim América",z:"Oeste",tipo:"galeria",lat:-23.5668,lng:-46.6672,info:"Desde 1988 (Ricardo Trevisan). ~500 m² experimentais. Yuli Yamagata, Vânia Mignone. Terça a sexta, 10h–19h; sábado, 10h–17h."},
{name:"Zipper Galeria",ig:"zippergaleria",site:"https://www.zippergaleria.com.br",addr:"R. Estados Unidos, 1494",b:"Jardim América",z:"Oeste",tipo:"galeria",lat:-23.5675,lng:-46.6681,info:"Desde 2010. Curadoria diversa, múltiplas mídias. Segunda a sexta, 10h–19h; sábado, 11h–17h."},
{name:"DAN Galeria",ig:"dangaleria",site:"https://www.dangaleria.com.br",addr:"R. Estados Unidos, 1638",b:"Jardim América",z:"Oeste",tipo:"galeria",lat:-23.5681,lng:-46.6712,info:"Modernismo brasileiro e concretismo; braço contemporâneo DAN Contemporânea."},
{name:"Pinakotheke São Paulo",site:"https://www.pinakotheke.com.br",addr:"R. Estados Unidos, 1216",b:"Jardim América",z:"Oeste",tipo:"galeria",lat:-23.5671,lng:-46.6653,info:"Casa histórica dedicada à arte brasileira dos séculos XX–XXI."},
{name:"Galeria Marcelo Guarnieri",ig:"galeriamarceloguarnieri",site:"https://www.galeriamarceloguarnieri.com.br",addr:"Al. Franca, 1054",b:"Jardim Paulista",z:"Oeste",tipo:"galeria",lat:-23.5621,lng:-46.6633,info:"Origem em Ribeirão Preto (1985); espaço nos Jardins. Fotografia e contemporâneo. Segunda a sexta, 10h–19h; sábado, 10h–17h."},
{name:"Simões de Assis",ig:"simoesdeassis",site:"https://simoesdeassis.com",addr:"Al. Lorena, 2050A",b:"Jardim Paulista",z:"Oeste",tipo:"galeria",lat:-23.5632,lng:-46.6691,info:"Fundada em Curitiba (1984). Abstração geométrica e contemporâneo."},
{name:"Galeria Luis Maluf",ig:"luis_maluf",site:"https://luismaluf.com",addr:"R. Peixoto Gomide, 1887",b:"Jardim Paulista",z:"Oeste",tipo:"galeria",lat:-23.5660,lng:-46.6622,info:"Arte contemporânea brasileira emergente."},
{name:"Choque Cultural",ig:"choquecultural",site:"http://choquecultural.com.br",addr:"Al. Sarutaiá, 206",b:"Jardim Paulista",z:"Oeste",tipo:"galeria",lat:-23.5686,lng:-46.6603,info:"Referência em arte urbana, grafite e street art desde 2004."},
{name:"Almeida & Dale",ig:"almeidaedale",site:"https://www.almeidaedale.com.br",addr:"R. Caconde, 152",b:"Jardim Paulista",z:"Oeste",tipo:"galeria",lat:-23.5712,lng:-46.6650,info:"Uma das maiores do país; incorporou a Galeria Millan em 2025. Mercado primário e secundário."},
/* site tirado em 23/09/2026: koganamaro.com nao resolve (DNS morto,
   confirmado no navegador e por fetch direto — ENOTFOUND). */
{name:"Verve Galeria",ig:"vervegaleria",site:"https://www.vervegaleria.com",addr:"Av. São Luís, 192 — Ed. Louvre, sobreloja 06",b:"República",z:"Centro",tipo:"galeria",lat:-23.5452,lng:-46.6425,info:"Contemporâneo; forte presença em feiras nacionais. Fica no Edifício Louvre, no centro — não nos Jardins."},
/* site tirado em 23/09/2026: galeriaberenicearvani.com redireciona pro
   dominio da Pinacoteca de Sao Paulo — dominio expirado ou repassado,
   nao serve mais a galeria. Sem substituto confirmado; nao visitar
   ate achar o endereco certo (Instagram @galeriaberenicearvani talvez
   tenha o link novo, mas isso e trabalho de captar.js, nao de radar). */
{name:"Galeria Berenice Arvani",ig:"galeriaberenicearvani",soIG:true,site:"",addr:"R. Oscar Freire, 540",b:"Cerqueira César",z:"Oeste",tipo:"galeria",lat:-23.5630,lng:-46.6672,info:"Modernos e contemporâneos brasileiros."},
/* site tirado em 23/09/2026: certificado SSL de galeriasuperficie.com.br
   aponta pra "battlemap.live" — dominio mal configurado ou tomado. Nao
   investigar mais sem checar primeiro se e seguro. */
{name:"Galeria Superfície",ig:"galeriasuperficie",site:"https://galeriasuperficie.com.br",addr:"R. Mourato Coelho, 790a",b:"Vila Madalena",z:"Oeste",tipo:"galeria",lat:-23.5607,lng:-46.6895,info:"Arte conceitual brasileira dos anos 1970 em diante."},
{name:"Paulo Kuczynski Escritório de Arte",ig:"pkgaleria",site:"https://www.pkgaleria.com",addr:"Al. Lorena, 1661",b:"Jardim Paulista",z:"Oeste",tipo:"galeria",lat:-23.5657,lng:-46.6661,info:"Mercado secundário de alto nível; mostras curadas."},
{name:"Ricardo Camargo Galeria",ig:"ricardocamargogaleria",soIG:true,addr:"R. Bento de Andrade ~",b:"Jardim Paulista",z:"Oeste",tipo:"galeria",lat:-23.5768,lng:-46.6662,info:"Arte brasileira moderna."},
{name:"Danielian São Paulo",ig:"danielian_galeria",site:"https://www.danielian.com.br",addr:"R. Estados Unidos, 2114 e 2157",b:"Jardim Paulista",z:"Oeste",tipo:"galeria",lat:-23.5695,lng:-46.6760,info:"Galeria carioca com espaço recente em SP."},
// --- Jardim Europa / Paulista ---
{name:"Galeria Nara Roesler",ig:"galerianararoesler",site:"https://nararoesler.art",addr:"Av. Europa, 655",b:"Jardim Europa",z:"Oeste",tipo:"galeria",lat:-23.5719,lng:-46.6739,info:"SP, Rio e NY. Abraham Palatnik, Vik Muniz, Tomie Ohtake."},
{name:"Luciana Brito Galeria",ig:"lucianabritogaleria",site:"https://lucianabritogaleria.com.br",addr:"Av. Nove de Julho, 5162",b:"Jardim Europa",z:"Oeste",tipo:"galeria",lat:-23.5758,lng:-46.6789,info:"Sede em casa modernista de Rino Levi (1958). Contemporâneo internacional. Segunda, 10h–18h; terça a sexta, 10h–19h; sábado, 11h–17h."},
{name:"Galeria Lume",ig:"galerialume",site:"https://www.galerialume.com",addr:"R. Gumercindo Saraiva, 54 ~",b:"Jardim Europa",z:"Oeste",tipo:"galeria",lat:-23.5731,lng:-46.6771,info:"Contemporâneo brasileiro e latino-americano."},
{name:"Gomide&Co",ig:"gomideco",site:"https://gomideco.com.br",addr:"Av. Paulista, 2644 (Ed. Rosa)",b:"Consolação",z:"Oeste",tipo:"galeria",lat:-23.5556,lng:-46.6622,info:"600 m² no corredor cultural da Paulista, com mezanino para individuais. Modernismo e contemporâneo. Segunda a sexta, 10h–19h; sábado, 11h–17h."},
// --- Pinheiros / Vila Madalena / Butantã ---
{name:"Almeida & Dale | Millan",ig:"galeriamillan",site:"https://almeidaedale.com.br",addr:"R. Fradique Coutinho, 1360",b:"Pinheiros",z:"Oeste",tipo:"galeria",lat:-23.5618,lng:-46.6898,info:"Espaço Fradique; a histórica Galeria Millan (1986) integrou-se à Almeida & Dale em 2025. Segunda a sexta, 10h–19h; sábado, 11h–16h."},
{name:"Fortes D'Aloia & Gabriel — Galeria",ig:"fortesdaloiagabriel",site:"https://fdag.com.br",addr:"R. Barão de Capanema, 343",b:"Cerqueira César",z:"Oeste",tipo:"galeria",lat:-23.5601,lng:-46.6673,info:"Unidade FDAG Jardins. Ernesto Neto, Rivane Neuenschwander, Erika Verzutti. Espaço-irmão: Galpão (Barra Funda). Terça a sexta, 10h–19h; sábado, 10h–18h."},
{name:"Galeria Estação",ig:"galeriaestacao",site:"https://www.galeriaestacao.com.br",addr:"R. Ferreira de Araújo, 625",b:"Pinheiros",z:"Oeste",tipo:"galeria",lat:-23.5641,lng:-46.6982,info:"Referência em arte popular brasileira e artistas autodidatas."},
{name:"Central Galeria",ig:"centralgaleria",site:"https://www.centralgaleria.com",addr:"R. Minas Gerais, 362",b:"Higienópolis",z:"Centro",tipo:"galeria",lat:-23.5539,lng:-46.6590,info:"Contemporâneo emergente. Segunda a sexta, 10h–19h; sábado, 11h–17h."},
{name:"Casa de Cultura do Parque",ig:"casadeculturadoparque",site:"https://ccparque.com.br",addr:"Av. Prof. Fonseca Rodrigues, 1300",b:"Alto de Pinheiros",z:"Oeste",tipo:"institucional",lat:-23.5477,lng:-46.7135,ing:{g:true},info:"Centro cultural em Alto de Pinheiros; ciclos expositivos em parceria com o ICCo. Quarta, quinta, sexta e domingo, 11h–18h; sábado, 11h–18h."},
{name:"Galeria Raquel Arnaud",ig:"galeriaraquelarnaud",site:"https://www.raquelarnaud.com",addr:"R. Fidalga, 125",b:"Vila Madalena",z:"Oeste",tipo:"galeria",lat:-23.5572,lng:-46.6891,info:"Desde 1974. Construtivo e abstração: Sérgio Camargo, Carlos Zilio."},
{name:"Galeria Dezoito",ig:"galeria.dezoito",site:"https://galeriadezoito.com",addr:"R. Simpatia, 23",b:"Vila Madalena",z:"Oeste",tipo:"galeria",lat:-23.5561,lng:-46.6872,info:"Espaço da Vila Madalena com foco em paisagem e pintura contemporânea."},
{name:"Marli Matsumoto Arte Contemporânea",ig:"marlimatsumoto_",site:"https://marlimatsumoto.com.br",addr:"R. João Alberto Moreira, 128",b:"Vila Madalena",z:"Oeste",tipo:"galeria",lat:-23.5542,lng:-46.6902,info:"Galeria + anexo experimental. Casa modernista de fim dos anos 1950."},
{name:"Galeria Leme",ig:"galerialeme",site:"https://galerialeme.com",addr:"Av. Valdemar Ferreira, 130",b:"Butantã",z:"Oeste",tipo:"galeria",lat:-23.5672,lng:-46.7121,info:"Prédio brutalista de Paulo Mendes da Rocha. Latino-americanos e africanos."},
// --- Barra Funda / Higienópolis / Vila Buarque / Centro ---
{name:"Mendes Wood DM",ig:"mendeswooddm",site:"https://mendeswooddm.com",addr:"R. Barra Funda, 216",b:"Barra Funda",z:"Centro",tipo:"galeria",lat:-23.5266,lng:-46.6572,info:"SP, Bruxelas, NY, Paris. Sonia Gomes, Paulo Nazareth, Solange Pessoa. Terça a sexta, 11h–19h; sábado, 10h–17h."},
{name:"Fortes D'Aloia & Gabriel — Galpão",ig:"fortesdaloiagabriel",site:"https://fdag.com.br",addr:"R. James Holland, 71",b:"Barra Funda",z:"Centro",tipo:"galeria",lat:-23.5245,lng:-46.6633,info:"Galpão industrial para mostras de grande escala. Terça a sexta, 10h–19h; sábado, 10h–18h."},
{name:"Galeria Vermelho",ig:"galeriavermelho",site:"https://galeriavermelho.com.br",addr:"R. Minas Gerais, 350",b:"Higienópolis",z:"Centro",tipo:"galeria",lat:-23.5541,lng:-46.6592,info:"Desde 2002. Performance, instalação e política. Verbo (mostra anual de performance). Terça a sexta, 10h–19h; sábado, 11h–17h."},
{name:"HOA Galeria",ig:"hoa.goooold",soIG:true,addr:"Higienópolis ~",b:"Higienópolis",z:"Centro",tipo:"galeria",lat:-23.5480,lng:-46.6560,info:"Fundada por Igi Ayedun, com foco em artistas negros e periféricos."},
{name:"Galeria Jaqueline Martins",ig:"galeriajaquelinemartins",addr:"R. Dr. Cesário Mota Jr., 443",b:"Vila Buarque",z:"Centro",tipo:"galeria",lat:-23.5452,lng:-46.6502,info:"Voltou a ser galeria própria em 2026, depois da Martins&Montero. Novo endereço a confirmar: veja o Instagram antes de ir."},
{name:"A Gentil Carioca SP",ig:"agentilcarioca",site:"https://agentilcarioca.com.br",addr:"Tv. Dona Paula, 108",b:"Higienópolis",z:"Centro",tipo:"galeria",lat:-23.5521,lng:-46.6599,info:"Filial paulistana da galeria carioca fundada por Ernesto Neto, Márcio Botner e Laura Lima."},
/* site tirado em 23/09/2026: segaleria.com.br redireciona pro site do
   Memorial da America Latina — nao e mais o site desta galeria. */
// --- Adições via Guia das Artes ---
{name:"Baró Galeria",ig:"barogaleria",site:"https://barogaleria.com",addr:"R. Amauri, 62 (pop-up Taller Zaragoza)",b:"Jardim Europa",z:"Oeste",tipo:"galeria",lat:-23.5800,lng:-46.6815,info:"Dirigida por Maria Baró. Sede transferida para a Espanha; retomou presença em São Paulo em 2026 com pop-up no Taller Zaragoza, em Jardim Europa. Diálogo Brasil–Espanha–América Latina."},
{name:"A7MA Galeria",addr:"R. Medeiros de Albuquerque, 250",b:"Vila Madalena",z:"Oeste",tipo:"galeria",lat:-23.5545,lng:-46.6858,site:"https://a7ma.com.br",ig:"a7magaleria",soIG:true,info:"Arte urbana e cultura de rua na Vila Madalena. Divulga majoritariamente pelo Instagram."},
{name:"Amoa Konoya Arte Indígena",ig:"amoakonoya",addr:"R. João Moura, 1002 ~",b:"Pinheiros",z:"Oeste",tipo:"galeria",lat:-23.5602,lng:-46.6851,info:"Dedicada à arte dos povos indígenas do Brasil."},
/* NAO adicionar site: blauprojects.com (visto no Instagram @blauprojects,
   23/09/2026) redireciona pra afiliado da AliExpress — dominio expirado
   e tomado, terceiro caso do dia (junto com Virgilio e Adelina). */
{name:"Blau Projects",ig:"blauprojects",soIG:true,addr:"R. Fradique Coutinho ~",b:"Pinheiros",z:"Oeste",tipo:"galeria",lat:-23.5608,lng:-46.6882,info:"Artistas emergentes e múltiplas linguagens."},
{name:"Galeria Aura",ig:"aura.galeria",site:"https://aura.art.br",addr:"R. da Consolação, 2767",b:"Jardim Paulista",z:"Oeste",tipo:"galeria",lat:-23.5566,lng:-46.6612,info:"Nasceu em 2015 como plataforma digital e virou galeria. Arte contemporânea brasileira."},
/* site tirado em 23/09/2026: a extensao de seguranca do navegador
   bloqueou yehudihollanderpappi.com por classificacao de risco. Pode ser
   falso positivo, mas nao investigado a fundo — reconferir antes de usar. */
{name:"Yehudi Hollander-Pappi",site:"https://yehudihollanderpappi.com",addr:"Al. Lorena, 1295",b:"Jardim Paulista",z:"Oeste",tipo:"galeria",lat:-23.5628,lng:-46.6641,info:"Galeria de jovens artistas; linguagens experimentais e temporalidade expandida."},
/* site tirado em 23/09/2026: adelina.org.br tentou dois golpes na mesma
   sessao — popup falso pedindo pra abrir o PowerShell e colar comando
   ("ClickFix", tecnica de malware) numa tentativa, reCAPTCHA bloqueando
   o grid de exposicoes na outra. NAO visitar — nem o radar-fontes.js,
   nem ninguem — enquanto isso nao for investigado (site comprometido ou
   dominio expirado/repassado). */
{name:"Adelina Galeria",ig:"adelinainstituto",soIG:true,site:"",addr:"Pinheiros (endereço a confirmar)",b:"Pinheiros",z:"Oeste",tipo:"galeria",lat:-23.5648,lng:-46.6920,info:"Arte contemporânea com foco em novos diálogos e pertencimento."},
{name:"Arteedições Galeria",ig:"arteedicoes_galeria",soIG:true,addr:"Jardins (endereço a confirmar)",b:"Jardim Paulista",z:"Oeste",tipo:"galeria",lat:-23.5655,lng:-46.6638,info:"Gravuras e edições: Hirst, Kapoor, Opie, Sonia Gomes, Leda Catunda."},
// --- Itaim / Moema / Vila Mariana (Sul) ---
{name:"Galeria Marília Razuk",ig:"galeriamariliarazuk",site:"https://www.galeriamariliarazuk.com.br",addr:"R. Jerônimo da Veiga, 131",b:"Itaim Bibi",z:"Sul",tipo:"galeria",lat:-23.5842,lng:-46.6752,info:"Desde 1992. Contemporâneo brasileiro."},
{name:"Galeria Mario Cohen",site:"https://galeriamariocohen.com.br",addr:"R. Capitão Francisco Padilha, 69",b:"Jardim Europa",z:"Oeste",tipo:"galeria",lat:-23.5800,lng:-46.6805,info:"Galeria dedicada à fotografia, brasileira e internacional."},
{name:"Galeria Jacques Ardies",site:"https://www.ardies.com",addr:"R. Morgado de Mateus, 579",b:"Vila Mariana",z:"Sul",tipo:"galeria",lat:-23.5811,lng:-46.6412,info:"Especializada em arte naïf brasileira desde 1979."},
// --- INSTITUCIONAIS ---
{name:"MASP",ig:"masp",site:"https://masp.org.br",addr:"Av. Paulista, 1578",b:"Bela Vista",z:"Centro",tipo:"institucional",lat:-23.5614,lng:-46.6559,ing:{i:85,m:42,free:"terças o dia todo (Nubank) e sextas das 18h às 21h (B3)",fonte:"masp.org.br/visite"},info:"Museu de Arte de São Paulo Assis Chateaubriand + Ed. Pietro Maria Bardi (14 andares). Terça, 10h–20h; quarta, quinta e domingo, 10h–18h; sexta, 10h–21h; sábado, 10h–18h; segunda, fechado."},
{name:"Pinacoteca de São Paulo",ig:"pinasp",site:"https://pinacoteca.org.br",addr:"Praça da Luz, 2",b:"Luz",z:"Centro",tipo:"institucional",lat:-23.5340,lng:-46.6336,ing:{i:40,m:20,free:"sábados e no 2º domingo de cada mês",obs:"+R$ 2 de taxa online; ingresso vale os três prédios",fonte:"pinacoteca.org.br"},info:"Pina Luz, Pina Estação e Pina Contemporânea."},
{name:"CCBB São Paulo",ig:"ccbbsp",site:"https://ccbb.com.br",addr:"R. Álvares Penteado, 112",b:"Sé",z:"Centro",tipo:"institucional",lat:-23.5470,lng:-46.6343,ing:{g:true,obs:"retirada de ingresso no site do BB ou na bilheteria"},info:"Centro Cultural Banco do Brasil, centro histórico."},
{name:"IMS Paulista",ig:"imoreirasalles",site:"https://ims.com.br",addr:"Av. Paulista, 2424",b:"Bela Vista",z:"Centro",tipo:"institucional",lat:-23.5561,lng:-46.6620,ing:{g:true},info:"Instituto Moreira Salles: fotografia, cinema e literatura."},
{name:"Itaú Cultural",ig:"itaucultural",site:"https://www.itaucultural.org.br",addr:"Av. Paulista, 149",b:"Bela Vista",z:"Centro",tipo:"institucional",lat:-23.5701,lng:-46.6462,ing:{g:true,obs:"Entrada gratuita.",fonte:"itaucultural.org.br"},info:"Programação gratuita na Paulista. Terça a sábado, 11h–20h; domingo, 11h–19h; segunda, fechado."},
{name:"Centro Cultural FIESP",site:"https://centrocultural.fiesp.com.br",addr:"Av. Paulista, 1313",b:"Cerqueira César",z:"Oeste",tipo:"institucional",lat:-23.5635,lng:-46.6544,ing:{g:true},info:"Centro cultural do Sesi-SP na Paulista, em frente à estação Trianon-Masp. Ingressos gratuitos, com reserva pelo Meu SESI."},
{name:"Centro Cultural São Paulo (CCSP)",site:"https://centrocultural.sp.gov.br",addr:"R. Vergueiro, 1000",b:"Paraíso",z:"Centro",tipo:"institucional",lat:-23.5701,lng:-46.6402,ing:{g:true},info:"Exposições, acervo e residências."},
{name:"Museu Judaico de São Paulo",ig:"museujudaicosp",site:"https://museujudaicosp.org.br",addr:"R. Martinho Prado, 128",b:"Bela Vista",z:"Centro",tipo:"institucional",lat:-23.5527,lng:-46.6478,ing:{i:20,m:10,free:"sábados",fonte:"museujudaicosp.org.br"},info:"Junto à sinagoga Beth-El."},
{name:"Pivô",site:"https://www.pivo.org.br",addr:"Av. Ipiranga, 200 (Copan, loja 54)",b:"República",z:"Centro",tipo:"institucional",lat:-23.5465,lng:-46.6448,ing:{g:true},info:"Plataforma sem fins lucrativos no Edifício Copan: mostras e residências. Segunda sede em Salvador desde 2023."},
{name:"Casa do Povo",site:"https://casadopovo.org.br",addr:"R. Três Rios, 252",b:"Bom Retiro",z:"Centro",tipo:"institucional",lat:-23.5281,lng:-46.6392,ing:{g:true},info:"Centro cultural experimental no Bom Retiro. Perfil de Instagram a confirmar."},
{name:"MAB FAAP",site:"https://www.faap.br/museu",addr:"R. Alagoas, 903",b:"Pacaembu",z:"Centro",tipo:"institucional",lat:-23.5426,lng:-46.6652,ing:{conf:true,obs:"Acervo e mostras regulares com entrada gratuita, mas a exposição Miró: Mestre das Formas tem ingresso vendido à parte em mmf26.com.br. A imprensa noticia R$ 50 (meia R$ 25) de terça a sexta e R$ 60 (meia R$ 30) aos sábados, domingos e feriados; os valores não estão publicados no site oficial.",fonte:"faap.br/mab"},info:"Museu de Arte Brasileira da FAAP."},
{name:"Instituto Tomie Ohtake",ig:"institutotomieohtake",site:"https://www.institutotomieohtake.org.br",addr:"R. Coropés, 88",b:"Pinheiros",z:"Oeste",tipo:"institucional",lat:-23.5687,lng:-46.7017,ing:{g:true},info:"Torre de Ruy Ohtake na Faria Lima."},
{name:"Casa-ateliê Tomie Ohtake",ig:"institutotomieohtake",site:"https://www.institutotomieohtake.org.br",addr:"R. Antônio de Macedo Soares, 1800",b:"Campo Belo",z:"Sul",tipo:"institucional",lat:-23.6171,lng:-46.6703,ing:{i:50,m:25,free:"3º sábado de cada mês",obs:"em dezembro, sexta a domingo, 10h às 17h; entrada até 16h",fonte:"institutotomieohtake.org.br"},info:"Casa em que Tomie Ohtake viveu e trabalhou."},
{name:"Sesc Pompeia",ig:"sescpompeia",site:"https://www.sescsp.org.br/unidades/sesc-pompeia",addr:"R. Clélia, 93",b:"Pompeia",z:"Oeste",tipo:"institucional",lat:-23.5273,lng:-46.6802,ing:{g:true,obs:"exposições gratuitas; alguns espetáculos são pagos"},info:"Complexo de Lina Bo Bardi; exposições de grande porte."},
{name:"MAM São Paulo",ig:"mamsaopaulo",site:"https://mam.org.br",addr:"Parque Ibirapuera, portão 3",b:"Ibirapuera",z:"Sul",tipo:"institucional",lat:-23.5871,lng:-46.6572,ing:{conf:true,obs:"confirme o valor no site do museu"},info:"Museu de Arte Moderna, no Parque Ibirapuera. Voltou à sede em setembro de 2026, com o 39º Panorama da Arte Brasileira, depois da reforma da marquise."},
{name:"MAC USP",site:"https://www.mac.usp.br",addr:"Av. Pedro Álvares Cabral, 1301",b:"Ibirapuera",z:"Sul",tipo:"institucional",lat:-23.5866,lng:-46.6512,ing:{g:true},info:"Museu de Arte Contemporânea da USP, antigo Detran."},
{name:"Museu Afro Brasil Emanoel Araujo",ig:"museuafrobrasil",site:"https://museuafrobrasil.org.br",addr:"Parque Ibirapuera, portão 10",b:"Ibirapuera",z:"Sul",tipo:"institucional",lat:-23.5882,lng:-46.6632,ing:{i:15,m:7.5,free:"quartas-feiras",fonte:"museuafrobrasil.org.br"},info:"Pavilhão Padre Manoel da Nóbrega."},
{name:"Oca — Pavilhão Lucas Nogueira Garcez",site:"https://www.parquedoibirapuera.org/oca/",addr:"Parque Ibirapuera, portão 3",b:"Ibirapuera",z:"Sul",tipo:"institucional",lat:-23.5875,lng:-46.6598,ing:{conf:true,obs:"varia conforme a mostra"},info:"Pavilhão de Niemeyer para grandes mostras."},
{name:"Fundação Bienal / Pavilhão Ciccillo Matarazzo",ig:"bienalsaopaulo",site:"https://bienal.org.br",addr:"Parque Ibirapuera, portão 3",b:"Ibirapuera",z:"Sul",tipo:"institucional",lat:-23.5878,lng:-46.6553,ing:{conf:true,obs:"Bienal é gratuita; demais eventos variam"},info:"Sede da Bienal de São Paulo e da feira SP-Arte (abril)."},
// --- FEIRA ---
{name:"ARCA",ig:"sp_arte",site:"https://www.sp-arte.com",addr:"Av. Manuel Bandeira, 360",b:"Vila Leopoldina",z:"Oeste",tipo:"feira",lat:-23.5232,lng:-46.7332,ing:{conf:true,obs:"feira com ingresso pago; confira valores na SP-Arte"},info:"Galpão de eventos; sede da SP-Arte Rotas."}
,
{name:"Mendes Wood DM — Casa Iramaia",ig:"mendeswooddm",site:"https://mendeswooddm.com",addr:"R. Iramaia, 105",b:"Jardim Europa",z:"Oeste",tipo:"galeria",lat:-23.5748,lng:-46.6752,info:"Segundo espaço paulistano da Mendes Wood DM, em casa modernista. Segunda a sexta, 11h–19h. Não abre sábado."},
{name:"GRUTA Espaço de Arte Contemporânea",site:"https://www.gruta.cc",ig:"gruta.cc",addr:"R. Barra Funda, 450 ~",b:"Barra Funda",z:"Centro",tipo:"galeria",lat:-23.5271,lng:-46.6585,info:"Espaço independente na Barra Funda; foco em artistas em início de carreira."},
{name:"Janaina Torres Galeria",addr:"R. Vitorino Carmilo, 427",b:"Barra Funda",z:"Centro",tipo:"galeria",lat:-23.5322,lng:-46.6567,info:"Galeria com sedes em São Paulo e Nova York; contemporâneo brasileiro.",site:"https://janainatorres.com.br",ig:"janainatorresgaleria"},
{name:"Sesc Pinheiros",ig:"sescpinheiros",site:"https://www.sescsp.org.br/unidades/pinheiros",addr:"R. Paes Leme, 195",b:"Pinheiros",z:"Oeste",tipo:"institucional",lat:-23.5665,lng:-46.7010,ing:{g:true,obs:"exposições gratuitas"},info:"Unidade do Sesc em Pinheiros; espaço expositivo no 2º andar."},
{name:"Farol Santander",ig:"farolsantander",site:"https://www.farolsantander.com.br/sp",addr:"R. João Brícola, 24",b:"Centro",z:"Centro",tipo:"institucional",lat:-23.5462,lng:-46.6340,ing:{i:45,m:22.5,obs:"ingresso único dá acesso às exposições, ao mirante e à Pista do 21; 10% de desconto com cartão Santander",fonte:"farolsantander.com.br/sp/ingressos"},info:"Centro cultural no antigo edifício Altino Arantes, no centro histórico."},
{name:"Cultura Artística",ig:"culturaartistica",site:"https://culturaartistica.org",addr:"R. Nestor Pestana, 196",b:"Consolação",z:"Centro",tipo:"institucional",lat:-23.5455,lng:-46.6440,ing:{g:true},info:"Teatro de Rino Levi; nova área expositiva inaugurada em 2026 com o programa Aberto Solo."},
{name:"MIS — Museu da Imagem e do Som",ig:"mis_sp",site:"https://www.mis-sp.org.br",addr:"Av. Europa, 158",b:"Jardim Europa",z:"Oeste",tipo:"institucional",lat:-23.5716,lng:-46.6706,ing:{conf:true,obs:"varia conforme a mostra"},info:"Museu estadual dedicado à imagem, ao som e à cultura audiovisual."},
{name:"Museu da Imigração",ig:"museudaimigracao",site:"https://museudaimigracao.org.br",addr:"R. Visconde de Parnaíba, 1316 ~",b:"Mooca",z:"Leste",tipo:"institucional",lat:-23.5497,lng:-46.6047,ing:{conf:true,obs:"confirme valores e gratuidades no site"},info:"Antiga Hospedaria de Imigrantes do Brás; acervo e mostras sobre migração."},
{name:"Vazio Criativo",ig:"vazio_criativo_",soIG:true,addr:"R. Lavradio, 573 ~",b:"Barra Funda",z:"Centro",tipo:"hibrido",lat:-23.5245,lng:-46.6650,ing:{g:true,obs:"terça a sexta, 10h–18h; sábado, 10h–16h"},info:"Espaço independente na Barra Funda que abriga mostras coletivas e projetos de artistas."},
// --- HÍBRIDOS: lojas-conceito, cafés, ateliês e espaços independentes com programa expositivo ---
{name:"Mata Lab — Mata São Paulo",ig:"matalabsp",soIG:true,addr:"Al. Rio Claro, 260",b:"Bela Vista",z:"Centro",tipo:"hibrido",lat:-23.5642,lng:-46.6522,ing:{g:true,obs:"visitação gratuita; aberto todos os dias"},info:"Loja-conceito de design e natureza com espaço expositivo próprio, o Mata Lab; mostras com curadoria e entrada franca."},
{name:"Auroras",ig:"auroras.art.br",site:"https://auroras.art.br",addr:"Av. São Valério, 426",b:"Morumbi",z:"Sul",tipo:"hibrido",lat:-23.6010,lng:-46.7180,ing:{g:true,obs:"sábados 11h–18h; demais dias com agendamento"},info:"Casa modernista de Gian Carlo Gasperini onde Ricardo Kugelmas mora e realiza cerca de cinco mostras por ano, cruzando artistas brasileiros e internacionais."},
{name:"Massapê Projetos",ig:"massape_projetos",soIG:true,addr:"R. Fortunato, 68",b:"Santa Cecília",z:"Centro",tipo:"hibrido",lat:-23.5395,lng:-46.6495,ing:{g:true,obs:"segunda a sexta, com agendamento"},info:"Plataforma de arte contemporânea gerida por artistas; galeria e ateliê compartilhado com Mano Penalva, Marcelo Pacheco, Marina Rodrigues, Fabiana Preti e Tchelo."},
{name:"Espaço República",ig:"espacorepublica",soIG:true,addr:"Av. São Luís, 86",b:"República",z:"Centro",tipo:"hibrido",lat:-23.5448,lng:-46.6405,ing:{g:true},info:"Núcleo cultural aberto em 2025 no centro histórico: cinco andares com ateliês privativos e coletivos, cursos, residência e andar expositivo. A Sala Vera Helena abriga as mostras."},
{name:"Ateliê397",ig:"atelie397",site:"https://atelie397.com",addr:"Travessa Dona Paula, 126",b:"Higienópolis",z:"Centro",tipo:"hibrido",lat:-23.5432,lng:-46.6558,ing:{g:true},info:"Desde 2003, um dos espaços independentes mais longevos da cidade: ateliê, residências e exposições de arte contemporânea. Mantém o Clínica Geral, grupo de acompanhamento de projetos."},
{name:"Ateliê Fidalga",site:"https://ateliefidalga.com.br",addr:"R. Fidalga, 299",b:"Vila Madalena",z:"Oeste",tipo:"hibrido",lat:-23.5578,lng:-46.6902,ing:{g:true},info:"Programa de formação e convivência entre artistas de diferentes gerações, com mostras coletivas periódicas."},
/* site tirado em 23/09/2026: aparelhaluzia.com.br nao resolve (DNS morto,
   confirmado no navegador e por fetch direto — ENOTFOUND). */
{name:"Aparelha Luzia",ig:"aparelhaluzia",soIG:true,site:"",addr:"R. Apa, 78",b:"Santa Cecília",z:"Centro",tipo:"hibrido",lat:-23.5375,lng:-46.6497,ing:{conf:true,obs:"varia conforme a programação"},info:"Quilombo urbano fundado em 2016: arte, cultura e política negra, com exposições, shows e encontros."},
{name:"Galeria Café",ig:"galeriacafesp",soIG:true,addr:"Praça Benedito Calixto, 103",b:"Pinheiros",z:"Oeste",tipo:"hibrido",lat:-23.5605,lng:-46.6862,ing:{g:true,obs:"exposições no térreo durante o dia"},info:"Café e bar com andar térreo dedicado a exposições com curadoria da Dasartes; obras à venda."},
{name:"Galeria Metrópole",site:"https://metropolegaleria.com.br",addr:"Av. São Luís, 187",b:"República",z:"Centro",tipo:"hibrido",lat:-23.5455,lng:-46.6415,ing:{g:true},info:"Edifício modernista transformado em polo criativo: lojas de design, ateliês, cafés e espaços de arte no centro."},
{name:"Galpão da Lapa",ig:"galpaodalapa",site:"https://galpaodalapa.art.br",addr:"Vila Anastácio, complexo Ceagesp (endereço exato a confirmar)",b:"Vila Anastácio",z:"Oeste",tipo:"institucional",lat:-23.5236,lng:-46.7159,info:"Coleção privada de arte contemporânea brasileira (mais de 2.000 obras, reunida por Andrea Pereira e José Olympio) instalada em galpão histórico do complexo Ceagesp. Visitas guiadas gratuitas mediante agendamento, quintas e sábados."},
{name:"Galeria Contempo",site:"https://galeriacontempo.com.br",addr:"Al. Gabriel Monteiro da Silva, 1644",b:"Jardim Europa",z:"Oeste",tipo:"galeria",lat:-23.5730,lng:-46.6706,info:"Dirigida por Marcia e Mônica Felmanas; em 2026 promoveu o retorno da obra de Aldir Mendes de Souza ao circuito expositivo. Segunda a sexta, 10h–19h; sábado, 10h–16h."},

/* --- casas novas, mapeadas em 14/09/2026 via diretório do AQA + Guia das Artes,
   confirmadas na fonte primária (site/Instagram) antes de entrar --- */
{name:"AM Galeria",ig:"amgaleriadearte",site:"https://amgaleria.com.br",addr:"Av. Nove de Julho, 4865",b:"Itaim Bibi",z:"Oeste",tipo:"galeria",lat:-23.5774,lng:-46.6727,info:"Investigações escultóricas em mármore e fios metálicos, entre outras linguagens."},
{name:"Casa Seva",site:"https://casaseva.com",addr:"Al. Lorena, 1257, Casa 1",b:"Jardins",z:"Oeste",tipo:"galeria",lat:-23.5724,lng:-46.6569,info:"Espaço dedicado a arte e sustentabilidade, entrada gratuita. Terça a sexta, 11h–18h."},
{name:"Casa Museu Ema Klabin",site:"https://emaklabin.org.br",addr:"R. Portugal, 43",b:"Jardim Europa",z:"Oeste",tipo:"institucional",lat:-23.5735,lng:-46.6757,info:"Casa-museu da Fundação Ema Gordon Klabin, com acervo de arte e objetos. Quarta a domingo, 11h–17h."},
{name:"Fólio Galeria",ig:"foliogaleria",site:"https://www.foliolivraria.com.br",addr:"R. Pedroso Alvarenga, 1046",b:"Itaim Bibi",z:"Sul",tipo:"galeria",lat:-23.5824,lng:-46.6804,info:"Especializada em livros de artista, edições limitadas e obras em papel desde 2000. Atendimento com hora marcada. Site e catálogo, sem mostra rotativa."},
{name:"Galeria Frente",ig:"galeriafrente",site:"https://galeriafrente.com.br",addr:"R. Dr. Melo Alves, 400",b:"Cerqueira César",z:"Oeste",tipo:"galeria",lat:-23.5609,lng:-46.6705,info:"Já expôs Portinari, Tarsila do Amaral e Tomie Ohtake."},
{name:"Fundação Maria Luisa e Oscar Americano",site:"https://fundacaooscaramericano.org.br",addr:"Av. Morumbi, 4077",b:"Morumbi",z:"Oeste",tipo:"institucional",lat:-23.6013,lng:-46.7096,info:"Casa-museu com 75 mil m² de área verde. Terça a domingo, 10h–17h30."},
/* site tirado em 23/09/2026: bergamingomide.com.br nao resolve (DNS
   morto, confirmado no navegador e por fetch direto — ENOTFOUND). */
{name:"Galeria Carbono",site:"https://carbonogaleria.com.br",addr:"R. Joaquim Antunes, 59",b:"Jardim Paulistano",z:"Oeste",tipo:"galeria",lat:-23.5674,lng:-46.6790,info:"Edições de arte contemporânea (múltiplos, gravuras, livros de artista) desde 2013, membro da ABACT. Entrada gratuita."},
{name:"Estação Pinacoteca",site:"https://pinacoteca.org.br",addr:"Largo General Osório, 66",b:"Santa Ifigênia",z:"Centro",tipo:"institucional",lat:-23.5348,lng:-46.6388,info:"Prédio \"Pina Estação\" da Pinacoteca de São Paulo — mesma instituição, endereço e programação próprios."},
{name:"Galeria Olido",site:"https://prefeitura.sp.gov.br/web/cultura/galeria_olido",addr:"Av. São João, 473",b:"Centro",z:"Centro",tipo:"institucional",lat:-23.5433,lng:-46.6389,info:"Centro cultural municipal com salas de exposição e Centro de Fotografia, reformado em 2004."},
{name:"Galeria Pilar",site:"https://galeriapilar.com",addr:"R. Barra Funda, 1030",b:"Santa Cecília",z:"Centro",tipo:"galeria",lat:-23.5267,lng:-46.6597,info:"Desde 2011, 400 m² de espaço expositivo."},
{name:"Galeria Tato",ig:"galeriatato",site:"https://www.galeriatato.com",addr:"R. Barra Funda, 893",b:"Barra Funda",z:"Centro",tipo:"galeria",lat:-23.5275,lng:-46.6587,info:"Fundada em 2010 por Tato DiLascio."},
/* site tirado em 23/09/2026: cantogravura.com.br mostra pagina padrao
   da Locaweb "Dominio nao encontrado" — hospedagem sem site ativo. */
{name:"Gravura Brasileira",ig:"gravurabrasileira",site:"https://www.gravurabrasileira.com",addr:"R. Ásia, 219",b:"Cerqueira César",z:"Oeste",tipo:"galeria",lat:-23.5549,lng:-46.6840,info:"Fundada em 1998, único espaço do país dedicado exclusivamente à gravura. Acervo de cerca de 3 mil gravuras originais."},
{name:"Instituto Çarê",ig:"institutoculturalcare",site:"https://institutocare.org.br",addr:"R. Dr. Avelino Chaves, 138",b:"Vila Leopoldina",z:"Oeste",tipo:"institucional",lat:-23.5364,lng:-46.7290,info:"Organização sem fins lucrativos criada em 2019, com núcleos de Acervos, Artes Visuais, Educação, Música e Pesquisa."},
{name:"Lombardi Galeria",ig:"lombardigaleria",soIG:true,addr:"R. Joaquim Antunes, 187",b:"Jardim Paulistano",z:"Oeste",tipo:"galeria",lat:-23.5666,lng:-46.6797,info:"Projeto focado em fotografia autoral como linguagem artística."},
{name:"Martins&Montero",ig:"martinsemontero",site:"https://martinsemontero.com",addr:"R. Jamaica, 50 ~",b:"Jardim América",z:"Oeste",tipo:"galeria",lat:-23.5680,lng:-46.6680,info:"Encerrada em 2026: Jaqueline Martins e Sé voltaram a ser galerias separadas."},
/* endereco corrigido em 23/09/2026: bio do Instagram (@mits.galeria) diz
   "Al.Tietê 618, Casa_7" — diferente do R. Padre João Manuel, 740 que
   estava aqui. Nao conferi qual data de mudanca; mantendo o que a fonte
   mais recente diz. lat/lng nao reajustados, a rua muda mas o bairro
   (Jardim Paulista) e proximo. */
{name:"MITS Galeria",ig:"mits.galeria",site:"https://www.mitsgaleria.art",addr:"Al. Tietê, 618, Casa 7",b:"Jardim Paulista",z:"Oeste",tipo:"galeria",lat:-23.5638,lng:-46.6644,info:"Galeria contemporânea criada em 2023."},
/* site tirado em 23/09/2026: certificado SSL de mube.art.br esta
   expirado — navegador bloqueia. Reconferir quando renovarem. */
{name:"MuBE",ig:"mube_sp",site:"https://www.mube.space",addr:"R. Alemanha, 221",b:"Jardim Europa",z:"Oeste",tipo:"institucional",lat:-23.5763,lng:-46.6764,info:"Museu Brasileiro de Escultura e Ecologia. Acervo arqueológico da FUMDHAM (Piauí) ao lado de escultura, desenho, pintura, gravura, fotografia e vídeo contemporâneos."},
{name:"Museu de Arte Sacra de São Paulo",site:"https://museuartesacra.org.br",addr:"Av. Tiradentes, 676",b:"Luz",z:"Centro",tipo:"institucional",lat:-23.5304,lng:-46.6314,info:"Na ala esquerda do Mosteiro da Luz. Via-Sacra de Victor Brecheret em terracota (1942–1946); obras de Anita Malfatti e Aldo Bonadei."},
{name:"Museu Lasar Segall",site:"https://museulasarsegall.org.br",addr:"R. Berta, 111",b:"Vila Mariana",z:"Sul",tipo:"institucional",lat:-23.5947,lng:-46.6353,info:"Museu federal (Ibram) dedicado ao pintor e gravador Lasar Segall."},
/* site tirado em 23/09/2026: oficinasculturais.org.br nao resolve (DNS
   morto, confirmado no navegador e por fetch direto — ENOTFOUND). */
{name:"Paço das Artes",site:"https://pacodasartes.org.br",addr:"R. Dr. Albuquerque Lins, 1345",b:"Higienópolis",z:"Centro",tipo:"institucional",lat:-23.5420,lng:-46.6589,info:"Instituição da Secretaria de Cultura do Estado de SP."},
{name:"Pinacoteca Contemporânea",site:"https://pinacoteca.org.br",addr:"Av. Tiradentes, 273",b:"Luz",z:"Centro",tipo:"institucional",lat:-23.5332,lng:-46.6333,info:"Terceiro prédio da Pinacoteca de São Paulo, inaugurado em 2023, integrado aos prédios Pina Luz e Pina Estação — ingresso único."},
{name:"Quadra Galeria",ig:"quadragaleria",site:"https://quadra.me",addr:"R. Barão de Tatuí, 521",b:"Vila Buarque",z:"Centro",tipo:"galeria",lat:-23.5405,lng:-46.6547,info:"Unidades em São Paulo e Rio de Janeiro."},
/* site tirado em 23/09/2026: redbullstation.com.br nao resolve (DNS
   morto, confirmado por fetch direto — ENOTFOUND). */
/* site tirado em 23/09/2026: galeriasancovsky.com nao resolve (DNS
   morto, confirmado por fetch direto — ENOTFOUND). */
{name:"Vila Itororó",site:"https://vilaitororo.prefeitura.sp.gov.br",addr:"R. Maestro Cardim, 60",b:"Bela Vista",z:"Centro",tipo:"institucional",lat:-23.5614,lng:-46.6406,info:"Construída entre 1922 e 1929, virou centro cultural municipal em 2021, ruínas arquitetônicas preservadas."},
/* site tirado em 23/09/2026: o dominio galeriavirgilio.com.br foi
   sequestrado e agora serve spam de apostas/cassino. NAO visitar —
   nem o radar-fontes.js, nem ninguem. Confirmado abrindo em duas abas
   separadas. Precisa achar o dominio novo da galeria (se existir) antes
   de repor este campo. */
{name:"Galeria Virgilio",ig:"galeria.virgilio",soIG:true,site:"",addr:"R. Dr. Virgilio de Carvalho Pinto, 426",b:"Pinheiros",z:"Oeste",tipo:"galeria",lat:-23.5620,lng:-46.6845,info:"Aberta em 2002 por Izabel Pinheiro, representa artistas contemporâneos emergentes."},
{name:"Memorial da América Latina",site:"https://memorial.org.br",addr:"Av. Auro Soares de Moura Andrade, 664",b:"Barra Funda",z:"Oeste",tipo:"institucional",lat:-23.5275,lng:-46.6654,info:"Galeria Marta Traba: único espaço museológico do Brasil inteiramente dedicado à arte latino-americana, 1.000 m² circulares."},
// --- Mapeamento de 02/11/2026 (diretórios AQA + Guia das Artes, cruzados com a base; endereço e Instagram conferidos no site oficial) ---
{name:"Sesc Belenzinho",ig:"sescbelenzinho",site:"https://www.sescsp.org.br/unidades/belenzinho/",addr:"R. Padre Adelino, 1000",b:"Belenzinho",z:"Leste",tipo:"institucional",lat:-23.5441,lng:-46.5845,info:"Unidade do Sesc São Paulo na zona leste, com exposições e programação cultural gratuita."},
{name:"Sesc Bom Retiro",ig:"sescbomretiro",site:"https://www.sescsp.org.br/unidades/bom-retiro/",addr:"Alameda Nothmann, 185",b:"Bom Retiro",z:"Centro",tipo:"institucional",lat:-23.5311,lng:-46.6433,info:"Unidade do Sesc São Paulo com exposições e programação cultural."},
{name:"Sesc Consolação",ig:"sescconsolacao",site:"https://www.sescsp.org.br/unidades/consolacao/",addr:"R. Dr. Vila Nova, 245",b:"Higienópolis",z:"Centro",tipo:"institucional",lat:-23.5461,lng:-46.6503,info:"Unidade do Sesc São Paulo entre Higienópolis e a Consolação, com exposições e programação cultural."},
{name:"Sesc Santana",ig:"sescsantana",site:"https://www.sescsp.org.br/unidades/santana/",addr:"Av. Luiz Dumont Villares, 579",b:"Santana",z:"Norte",tipo:"institucional",lat:-23.4980,lng:-46.6130,info:"Unidade do Sesc São Paulo na zona norte, com exposições e programação cultural."},
{name:"Sesc Casa Verde",site:"https://www.sescsp.org.br/unidades/casa-verde/",addr:"R. Leão XIII, 500",b:"Casa Verde",z:"Norte",tipo:"institucional",lat:-23.5006,lng:-46.6465,ing:{g:true,obs:"exposições gratuitas"},info:"Unidade do Sesc na Zona Norte."},
{name:"Sesc Santo Amaro",site:"https://www.sescsp.org.br/unidades/santo-amaro/",addr:"R. Amador Bueno, 505",b:"Santo Amaro",z:"Sul",tipo:"institucional",lat:-23.6534,lng:-46.7127,ing:{g:true,obs:"exposições gratuitas"},info:"Unidade do Sesc na Zona Sul."},
{name:"Caixa Cultural São Paulo",site:"https://www.caixacultural.gov.br",addr:"Praça da Sé, 111",b:"Sé",z:"Centro",tipo:"institucional",lat:-23.5492,lng:-46.6327,info:"Centro cultural da Caixa na Praça da Sé."},
{name:"Sesc Itaquera",ig:"sescitaquera",site:"https://www.sescsp.org.br/unidades/itaquera/",addr:"Av. Fernando do Espírito Santo Alves de Mattos, 1000",b:"Itaquera",z:"Leste",tipo:"institucional",lat:-23.5816,lng:-46.4619,info:"Unidade do Sesc São Paulo ao lado do Parque do Carmo, com exposições e programação cultural."},
{name:"Sesc 24 de Maio",ig:"sesc24demaio",site:"https://www.sescsp.org.br/unidades/24-de-maio/",addr:"R. 24 de Maio, 109",b:"República",z:"Centro",tipo:"institucional",lat:-23.5441,lng:-46.6400,info:"Unidade do Sesc São Paulo no centro, com exposições e programação cultural."},
{name:"Sesc Vila Mariana",ig:"sescvilamariana",site:"https://www.sescsp.org.br/unidades/vila-mariana/",addr:"R. Pelotas, 141",b:"Vila Mariana",z:"Sul",tipo:"institucional",lat:-23.5820,lng:-46.6453,info:"Unidade do Sesc São Paulo com exposições e programação cultural."},
{name:"Sesc Avenida Paulista",ig:"sescavpaulista",site:"https://www.sescsp.org.br/unidades/avenida-paulista/",addr:"Av. Paulista, 119",b:"Paraíso",z:"Centro",tipo:"institucional",lat:-23.5707,lng:-46.6457,info:"Unidade do Sesc São Paulo na Avenida Paulista, com exposições e programação cultural."},
{name:"Sesc Ipiranga",ig:"sescipiranga",site:"https://www.sescsp.org.br/unidades/ipiranga/",addr:"R. Bom Pastor, 822",b:"Ipiranga",z:"Sul",tipo:"institucional",lat:-23.5841,lng:-46.6080,info:"Unidade do Sesc São Paulo com exposições e programação cultural."},
{name:"Sesc Parque Dom Pedro II",ig:"sescpqdompedro",site:"https://www.sescsp.org.br/unidades/parque-dom-pedro-ii/",addr:"Praça São Vito, s/n",b:"Centro",z:"Centro",tipo:"institucional",lat:-23.5429,lng:-46.6279,info:"Unidade do Sesc São Paulo aberta em dezembro de 2026, com espaço expositivo."},
{name:"Galleria Continua São Paulo",ig:"galleriacontinua",site:"https://www.galleriacontinua.com",addr:"R. Piauí, 844",b:"Higienópolis",z:"Centro",tipo:"galeria",lat:-23.5448,lng:-46.6587,info:"Unidade brasileira da galeria italiana Galleria Continua."},
{name:"Casa das Rosas",ig:"casadasrosas",site:"https://www.casadasrosas.org.br",addr:"Av. Paulista, 37",b:"Bela Vista",z:"Centro",tipo:"institucional",lat:-23.5711,lng:-46.6452,info:"Espaço de literatura e poesia no casarão da Avenida Paulista, com exposições e programação gratuita."},
{name:"Casa Guilherme de Almeida",ig:"casaguilhermedealmeida",site:"https://www.casaguilhermedealmeida.org.br",addr:"R. Macapá, 187",b:"Sumaré",z:"Oeste",tipo:"institucional",lat:-23.5469,lng:-46.6739,info:"Casa-museu do poeta Guilherme de Almeida, com exposições temporárias e programação literária."},
{name:"Instituto Bardi Casa de Vidro",ig:"institutobardi",site:"https://institutobardi.com.br",addr:"R. Gen. Almério de Moura, 200",b:"Morumbi",z:"Sul",tipo:"institucional",lat:-23.6137,lng:-46.7088,info:"Casa projetada por Lina Bo Bardi em 1951, onde viveu com Pietro Maria Bardi. Visitas e exposições com agendamento."},
{name:"Complexo Cultural Funarte",site:"https://www.gov.br/funarte",addr:"Alameda Nothmann, 1058",b:"Campos Elíseos",z:"Centro",tipo:"institucional",lat:-23.5353,lng:-46.6509,info:"Complexo da Funarte em São Paulo, com galerias, teatro e salas de ensaio. Exposições gratuitas."},
{name:"Museu da Casa Brasileira",site:"https://www.mcb.org.br",addr:"Av. Brigadeiro Faria Lima, 2705",b:"Jardim Europa",z:"Oeste",tipo:"institucional",lat:-23.5800,lng:-46.6844,info:"Museu de arquitetura e design, em casarão dos anos 1940 na Faria Lima, com exposições temporárias."},
{name:"Memorial da Resistência",ig:"memorialdaresistenciasp",site:"https://memorialdaresistenciasp.org.br",addr:"Largo General Osório, 66",b:"Luz",z:"Centro",tipo:"institucional",lat:-23.5348,lng:-46.6388,info:"Museu no antigo prédio do Deops, ao lado da Estação Pinacoteca, com exposição de longa duração e mostras temporárias."},
{name:"Museu da Língua Portuguesa",ig:"museudalinguaportuguesa",site:"https://www.museudalinguaportuguesa.org.br",addr:"Praça da Luz, s/n",b:"Luz",z:"Centro",tipo:"institucional",lat:-23.5343,lng:-46.6361,info:"Museu instalado na Estação da Luz, com mostras temporárias além da exposição principal."},
{name:"Museu Belas Artes de São Paulo",ig:"belasartes",site:"https://www.belasartes.br",addr:"Praça da Liberdade, 71",b:"Liberdade",z:"Centro",tipo:"institucional",lat:-23.5545,lng:-46.6353,info:"Museu privado na Liberdade, com exposições temporárias de arte."},
{name:"Museu Casa Modernista",ig:"museudacidade",site:"https://www.museudacidade.prefeitura.sp.gov.br",addr:"R. Santa Cruz, 325",b:"Vila Mariana",z:"Sul",tipo:"institucional",lat:-23.5964,lng:-46.6335,info:"Casa projetada por Gregori Warchavchik em 1930, marco da arquitetura modernista brasileira. Abriga exposições."},
{name:"Casa da Imagem",ig:"museudacidade",site:"https://www.museudacidade.prefeitura.sp.gov.br",addr:"R. Roberto Simonsen, 136",b:"Sé",z:"Centro",tipo:"institucional",lat:-23.5486,lng:-46.6323,info:"Casa do século XVIII no centro histórico, dedicada à memória visual da cidade, com exposições de fotografia e artes."},
{name:"Centro Cultural Sesi Itaquera",site:"https://www.sesisp.org.br/cultura/centros-culturais-sesi",addr:"Av. Miguel Ignácio Curi, 2438",b:"Itaquera",z:"Leste",tipo:"institucional",lat:-23.5444,lng:-46.4651,ing:{g:true},info:"Centro cultural do Sesi na Zona Leste, aberto em setembro de 2026, com teatro e galeria de exposições."},
{name:"Casa Bradesco",site:"https://casabradesco.com.br",addr:"Al. Rio Claro, 190",b:"Bela Vista",z:"Centro",tipo:"institucional",lat:-23.5612,lng:-46.6528,ing:{i:60,m:30,fonte:"casabradesco.com.br"},info:"Espaço de exposições do Bradesco dentro da Cidade Matarazzo, na Bela Vista."},
{name:"Museu do Ipiranga",site:"https://museudoipiranga.org.br",addr:"R. dos Patriotas, 100",b:"Ipiranga",z:"Sul",tipo:"institucional",lat:-23.5856,lng:-46.6097,info:"Museu da Universidade de São Paulo no prédio de 1895, no Parque da Independência, com exposições de história e imagem."},
{name:"Nucle1",ig:"nucle.1",soIG:true,addr:"R. Muniz de Souza, 809",b:"Aclimação",z:"Centro",tipo:"hibrido",lat:-23.5621,lng:-46.6239,ing:{g:true},info:"Centro de artes criado pelo artista Enivo num prédio de oito andares, antiga fábrica de gravatas. Ateliês, exposições, cursos e arte urbana. Aberto em 2026. Quarta a sábado, 12h–18h, com visita agendada."},
{name:"Sobresolo",addr:"R. Prof. Atílio Innocenti, 681, sobreloja",b:"Vila Nova Conceição",z:"Sul",tipo:"galeria",lat:-23.5921,lng:-46.6799,info:"Espaço independente do artista e curador Vitor Mazon, na sobreloja de um restaurante. Aberto em outubro de 2025."},
{name:"Ewbank&Co",site:"https://ewbankco.com",addr:"R. Barão de Capanema, 199",b:"Cerqueira César",z:"Oeste",tipo:"galeria",lat:-23.5606,lng:-46.6668,info:"Galeria nos Jardins, com pintura, gravura e escultura de artistas contemporâneos."}
];

/* ================= EXPOS ================= */
const EXPOS = [
{t:"Glitch — Giulia Puntel",a:"Giulia Puntel",v:"Sardenberg",ini:"2026-11-28",fim:"2027-01-16",d:"Terceira individual da artista na galeria. Pinturas que partem da falha, do ruído e da imagem interrompida.",img:"img/glitch-giulia-puntel-sardenberg.jpg",cred:"Giulia Puntel. Divulgação Sardenberg"},
{t:"Balcão de Mulheres — Pinky Wainer",a:"Pinky Wainer",v:"Sardenberg",ini:"2026-11-28",fim:"2027-01-16",d:"Continuação da mostra da artista no Museu Judaico. O nome vem do mezanino da antiga sinagoga, onde ficavam as mulheres.",img:"img/balcao-de-mulheres-pinky-wainer-sardenberg.jpg",cred:"Pinky Wainer. Divulgação Sardenberg"},
{t:"Estrada, caminhos retos — Adolfo Estrada",a:"Adolfo Estrada",v:"DAN Galeria",ini:"2026-11-21",fim:"2027-02-27",addr:"R. Amauri, 73",b:"Jardim Europa",d:"Individual na DAN Contemporânea, o braço contemporâneo da galeria.",img:"img/estrada-caminhos-retos-dan-galeria.png",cred:"Cortesia DAN Galeria"},
{t:"Misteriosa manhã radiosa — Clara Moreira",a:"Clara Moreira",v:"Galeria Lume",ini:"2026-12-05",fim:"2027-02-06",d:"Trabalhos sobre manhãs e luz, com alusões a alegorias antigas e seres imaginários. Texto de Rita Vênus.",img:"img/misteriosa-manha-radiosa-galeria-lume.jpg",cred:"Cortesia Galeria Lume"},
{t:"Aquilo que nos resiste — Ani Cuenca",a:"Ani Cuenca",v:"Galeria Lume",ini:"2026-12-05",fim:"2027-02-06",d:"Individual da artista, aberta junto com a mostra de Clara Moreira.",img:"img/aquilo-que-nos-resiste-galeria-lume.jpg",cred:"Cortesia Galeria Lume"},
{t:"O enigma da pedra — Nilda Neves",a:"Nilda Neves",v:"Gomide&Co",ini:"2026-10-29",fim:"2027-01-22",d:"Primeira individual da artista na galeria, com pinturas de grutas e paisagens noturnas. Texto de Renato Menezes.",img:"img/o-enigma-da-pedra-gomide-co.webp",cred:"Cortesia Gomide&Co"},
{t:"Mezanino — Alfredo Spampinato",a:"Alfredo Spampinato",v:"Gomide&Co",ini:"2026-10-29",fim:"2027-01-22",d:"Primeira mostra dedicada ao artista no Brasil, com paisagens dos anos 1950 e 1960. Texto de Fernanda Pitta.",img:"img/mezanino-gomide-co.webp",cred:"Cortesia Gomide&Co"},
{t:"Atlas de possíveis destinos",a:"Amilcar de Castro, Anna Maria Maiolino, Aurelino dos Santos, Binário Armada, David Almeida, Hélio Oiticica, Hermelindo Fiaminghi, Jaider Esbell, José Damasceno, Joseca Yanomami, Lidia Lisbôa, Luiz Sacilotto, Lydia Okumura, Lygia Pape, Madalena dos Santos Reinbolt, Moffat Takadiwa, Montez Magno, Nuno Ramos, Rubem Valentim, Sara Ramo",v:"Almeida & Dale | Millan",ini:"2026-11-07",fim:"2027-01-09",d:"Coletiva com curadoria de Amanda Arantes, Cristiano Raimondi e Lucas Goulart. Parte do Livro da Arquitetura II, de Lygia Pape, e junta obras por ritmo, série e geometria.",img:"img/atlas-de-possiveis-destinos-almeida-dale-millan.jpg",cred:"Cortesia Almeida & Dale | Millan"},
{t:"Bicho é gente",a:"",v:"Galeria Estação",ini:"2026-12-09",fim:"2027-01-16",d:"Coletiva. Abertura em 9 de dezembro; artistas ainda não divulgados pela galeria.",img:"img/bicho-e-gente-galeria-estacao.jpg",cred:"Cortesia Galeria Estação"},
{t:"eu não vim sozinha — Carmézia Emiliano",a:"Carmézia Emiliano",v:"Central Galeria",ini:"2026-11-28",fim:"2027-02-13",d:"Primeira individual da artista no novo espaço da galeria, com pinturas sobre a memória e o cotidiano do povo macuxi. Texto de Lisette Lagnado.",img:"img/eu-nao-vim-sozinha-central-galeria.jpg",cred:"Cortesia Central Galeria"},
{t:"a boca é um lugar — Raphaela Melsohn",a:"Raphaela Melsohn",v:"Central Galeria",ini:"2026-11-28",fim:"2027-02-13",d:"Individual com curadoria de Galciani Neves.",img:"img/a-boca-e-um-lugar-central-galeria-obra.jpg",cred:"Foto: Ana Pigosso. Cortesia Central Galeria",img2:"img/a-boca-e-um-lugar-central-galeria-obra-2.jpg"},
{t:"plano dos desejos — André Felipe Cardoso",a:"André Felipe Cardoso",v:"Central Galeria",ini:"2026-11-28",fim:"2027-02-13",d:"Primeira individual do artista na galeria, com intervenções em imagens e objetos recolhidos em deslocamentos. Texto de Lorraine Mendes.",img:"img/plano-dos-desejos-central-galeria-obra.jpg",cred:"Foto: Ana Pigosso. Cortesia Central Galeria",img2:"img/plano-dos-desejos-central-galeria-obra-2.jpg"},
{t:"Cada um com seu cada qual",a:"Adam Leef, Alan Berry, Állisson Opitz, André Felipe, André Tietzmann, Bradley Theodore, Everson Fonseca, Felipe Scandelari, Felipe Visor, Flavia Fabbriziani, Flavio Rossi, Frida Harari Sitton, James Rowland, Karen de Picciotto, Luísa Martins, Michael Naify, Patricia Guerreiro, Ricardo Sanchez, Rodrigo Barrales, Roffa, San Bertini, William Baglione",v:"Galeria Dezoito",ini:"2026-11-18",fim:"2027-02-13",d:"Coletiva com 22 artistas de linguagens diferentes, sem uma unidade estética comum.",img:"img/cada-um-com-seu-cada-qual-galeria-dezoito.jpg",cred:"Cortesia Galeria Dezoito"},
{t:"Origens — Michael Naify",a:"Michael Naify",v:"Museu Lasar Segall",ini:"2026-11-07",fim:"2027-03-22",d:"Cianótipos banhados em café, feitos no Quadrilátero Ferrífero e na antiga Estrada Real, sobre extração e origem. Curadoria de Luiz Armando Bagolin; apresentação da Galeria 18.",img:"img/origens-museu-lasar-segall.jpg",cred:"Michael Naify, da série Origens"},
{t:"Mir Zaynen Do! Estamos aqui! — Yael Bartana",a:"Yael Bartana",v:"Casa do Povo",ini:"2026-12-02",fim:"2027-01-30",d:"Filme de Yael Bartana rodado no TAIB com o Coral Tradição e o Ilú Obá de Min, acompanhado de arquivos, partituras e estandartes. Terça a sábado, 14h às 19h.",img:"img/mir-zaynen-do-casa-do-povo.jpg",cred:"Cortesia Casa do Povo"},
{t:"35º Programa de Exposições do CCSP",a:"Alex Oliveira, Arivanio Kixelô, Beá Meira, Blecaute, Chris Ameln, Dani Cavalier, Douglas de Souza, Frederico Ravioli, Gabriel Pessoto, Gu da Cei, João Nascimento, Marcelle Nascimento, Mari Dagli, Marlan Cotrim, Mitsy Queiroz, Orimà, Oto Ferreira, Rafael Pagatini, Rodrigo Linhares, Sylvana Lobo, Talita Hoffmann, Valentina Tedeschi, Walter Pimentel, Yanaki Herrera, Raphael Escobar, Lídia Lisboa",v:"Centro Cultural São Paulo (CCSP)",ini:"2026-11-14",fim:"2027-02-28",d:"Mostra do edital anual de exposições, com 24 artistas selecionados e projetos inéditos de Raphael Escobar e Lídia Lisboa. Pisos Caio Graco e Flávio de Carvalho. Gratuito.",img:"img/35-programa-de-exposicoes-ccsp.jpg",cred:"Divulgação CCSP"},
{t:"Tecnologias baixas — Lucas Almeida",a:"Lucas Almeida",v:"Galeria Pilar",ini:"2026-11-17",fim:"2027-01-16",d:"Pinturas e colagens recentes que misturam acrílica, papelão e cerâmica. Texto de Caio Bonifácio.",img:"img/tecnologias-baixas-galeria-pilar.jpg",cred:"Cortesia Galeria Pilar"},
{t:"1:1",a:"Fyodor Pavlov Andreevich, Aline Setton, Beatriz Lindenberg",v:"MITS Galeria",ini:"2026-11-26",fim:null,d:"Curadoria de Lara Maia. Trabalhos na escala do corpo, o da artista ou o do visitante. Fica até fevereiro de 2027; dia de encerramento não divulgado.",img:"img/1-1-aline-setton-mits-galeria.jpg",cred:"Aline Setton. Foto Julia Thompson"},
{t:"Cláudio Pastro — Uma ponte entre dois mundos",a:"Cláudio Pastro",v:"Museu de Arte Sacra de São Paulo",ini:"2026-11-07",fim:"2027-03-28",d:"As séries Parábolas e Cântico dos Cânticos, do fim dos anos 1980, pela primeira vez em São Paulo, nos dez anos da morte do artista. Curadoria de Silvana Borges e Christiane Meier.",img:"img/claudio-pastro-museu-de-arte-sacra.jpg",cred:"Cortesia Museu de Arte Sacra de São Paulo"},
{t:"Igreja dos Remédios — Reconstruindo Memórias",a:"",v:"Museu de Arte Sacra de São Paulo",ini:"2026-12-05",fim:"2027-03-28",d:"Documentos, pinturas e realidade aumentada recuperam a igreja demolida em 1942 e 1943. Curadoria de Yasmine Machado Lima, Lucas Almeida e Andrew Britt.",img:"img/igreja-dos-remedios-museu-de-arte-sacra.jpg",cred:"Cortesia Museu de Arte Sacra de São Paulo"},
{t:"No olho da rua — Sato do Brasil",a:"Sato do Brasil",v:"Memorial da Resistência",ini:"2026-06-27",fim:"2027-03-28",d:"Fotografias de São Paulo, de 2015 a 2025, sobre formas de organização coletiva no espaço urbano. Curadoria de Juliana Caffé.",img:"img/no-olho-da-rua-memorial-da-resistencia.jpg",cred:"Foto: Isabella Matheus",vista:true},
{t:"Tomar a Palavra/Reescrever o Mapa",a:"Arthur Bispo do Rosário, Vik Muniz",v:"Museu da Língua Portuguesa",ini:"2026-12-11",fim:"2027-06-13",d:"Cerca de 50 trabalhos sobre como a língua portuguesa cria comunidade entre territórios da América, Ásia, África e Europa. Curadoria de Keyna Eleison. Fica até junho de 2027.",img:"img/tomar-a-palavra-reescrever-o-mapa-museu-da-lingua-portuguesa.jpg",cred:"Divulgação Museu da Língua Portuguesa"},
{t:"Resiliências",a:"Fellipe Lopes",v:"Museu da Imigração",ini:"2026-12-10",fim:"2027-04-25",d:"Fotojornalismo sobre experiências migratórias contemporâneas. Abertura em 10 de dezembro, às 11h.",img:"img/resiliencias-museu-da-imigracao.jpg",cred:"Cortesia Museu da Imigração"},
{t:"Reatar",a:"",v:"Museu da Imigração",ini:"2026-07-31",fim:"2027-02-28",d:"Cinco módulos sobre memória, corpos migrantes e vínculos com o lugar de origem, a partir de fios.",img:"img/reatar-museu-da-imigracao.jpg",vista:true,cred:"Cortesia Museu da Imigração"},
{t:"56º Anual de Arte FAAP",a:"",v:"MAB FAAP",ini:"2026-12-01",fim:"2027-03-28",d:"Obras de 41 alunos selecionadas por comissão de premiação, na Sala Annie Alvares Penteado. O museu fecha para recesso de 21/12 a 4/1.",img:"img/56-anual-de-arte-faap-mab-faap.jpg",cred:"Cortesia MAB FAAP"},
{t:"Cerne — Oto Ferreira",a:"Oto Ferreira",v:"Verve Galeria",ini:"2026-11-14",fim:"2027-01-30",d:"Curadoria de Renato de Cara. Esculturas em madeira policromada: troncos e pranchas trabalhados em superfícies texturizadas, sem figuração.",img:"img/cerne-verve-galeria.jpg",cred:"Foto de Ana Pigosso. Cortesia Verve Galeria"},
{t:"Netso Terego — Ziel Karapotó",a:"Ziel Karapotó",v:"Galeria Aura",ini:"2026-11-25",fim:"2027-01-30",d:"Primeira individual do artista em São Paulo, com texto curatorial de Melissa Alves. Pintura, objeto instalativo, performance e fotoperformance a partir de rituais como o Toré e o Ouricuri e das cosmologias do povo Karapotó.",img:"img/netso-terego-galeria-aura.webp",cred:"Reprodução Flavio Freire / Cortesia Galeria Aura"},
{t:"Lady Snowblood — Sarah Morris",a:"Sarah Morris",v:"Fortes D'Aloia & Gabriel — Galpão",ini:"2026-11-12",fim:"2027-01-30",d:"Nova série de pinturas feita em relação ao Brasil, a partir de entidades corporativas como Telefônica, Banco Safra, Ambev, Unilever, Klabin e Vale.",img:"img/lady-snowblood-fortes-d-aloia-galpao.jpg",cred:"Cortesia Fortes D'Aloia & Gabriel"},
{t:"Maré-baixa — João Maria Gusmão",a:"João Maria Gusmão",v:"Fortes D'Aloia & Gabriel — Galpão",ini:"2026-11-12",fim:"2027-01-30",d:"Exposição de arte nova e recente do artista português, com fotopinturas e esculturas fotográficas.",img:"img/mare-baixa-fortes-d-aloia-galpao.jpg",cred:"João Maria Gusmão, Filme sobre o tempo. Cortesia Fortes D'Aloia & Gabriel"},
{t:"Desenhos — Marcus Vinícius",a:"Marcus Vinícius",v:"Galeria Marcelo Guarnieri",ini:"2026-11-11",fim:"2027-01-30",d:"Cerca de 70 obras de 2025 e 2026, em MDF laminado e perfis de alumínio, entre desenho, pintura, escultura e colagem. Texto crítico de José Augusto Ribeiro.",img:"img/desenhos-galeria-marcelo-guarnieri.jpg",cred:"Cortesia Galeria Marcelo Guarnieri",vista:true},
{t:"África: ancestralidade e sincretismos",a:"",v:"Fundação Maria Luisa e Oscar Americano",ini:"2026-10-24",fim:"2027-03-01",d:"Reúne 94 peças, entre máscaras, esculturas, bustos e objetos ligados à religiosidade de povos do continente africano.",img:"img/africa-ancestralidade-oscar-americano.jpg",cred:"Cortesia Fundação Maria Luisa e Oscar Americano"},
{t:"Atrito: arqueologia do presente — Vhils",a:"Vhils",v:"Galleria Continua São Paulo",ini:"2026-11-14",fim:"2027-02-20",d:"Curadoria de Ana Carolina Ralston. Exposição do artista português Alexandre Farto, o Vhils. De terça a sexta, das 10h às 18h, e sábado, das 10h às 15h. Entrada gratuita.",img:"img/atrito-galleria-continua-sao-paulo.jpg",cred:"Foto: Jose Pando Lucas. Cortesia Galleria Continua"},
{t:"(entre parênteses: a arte de Florian Raiss)",a:"Florian Raiss",v:"Paço das Artes",ini:"2026-12-03",fim:"2027-02-14",d:"Curadoria de Tadeu Chiarelli, realização da Galeria Lume. Antologia do escultor, que viveu de 1955 a 2018. Abertura em 3 de dezembro, das 17h às 21h. Entrada gratuita.",img:"img/entre-parenteses-a-arte-de-florian-raiss-paco-das-artes.png",cred:"Cortesia Paço das Artes"},
{t:"Lost in Translation (Encontros e desencontros) — Vik Muniz",a:"Vik Muniz",v:"Casa-ateliê Tomie Ohtake",ini:"2026-11-29",fim:"2027-02-28",d:"Curadoria de Tálisson Melo. Fotografias da série Metachrome, de 2024 e 2025, e trabalhos de 2026 reinterpretam composições de Tomie Ohtake na casa em que a artista viveu. Entrada paga.",img:"img/lost-in-translation-casa-atelie-tomie-ohtake.jpg",cred:"Vik Muniz, Color Studies 13, after Tomie Ohtake. Cortesia Instituto Tomie Ohtake"},
{t:"Jesús Soto",a:"Jesús Soto",v:"MASP",ini:"2026-11-27",fim:"2027-04-04",d:"Curadoria de Adriano Pedrosa e Mateus Nunes. Obras do início da década de 1950 ao final dos anos 1980 do artista venezuelano, nome da arte cinética e autor dos Penetráveis.",img:"img/jesus-soto-masp.jpg",cred:"Jesús Soto, Materia y vibración, 1961. Cortesia Archives Soto, Paris"},
{t:"mi nombre es Venezuela — Manuel Herreros e Mateo Manaure",a:"Manuel Herreros, Mateo Manaure",v:"MASP",ini:"2026-11-27",fim:"2027-04-04",d:"Curadoria de Glaucea Helena de Britto e Matheus de Andrade. A mostra apresenta o filme TRANS, produção audiovisual latino-americana.",img:"img/mi-nombre-es-venezuela-manuel-herreros-e-mateo-manaure-masp.jpg",cred:"Cortesia MASP"},
{t:"O que fica depois que o azul se vai — Juliana dos Santos",a:"Juliana dos Santos",v:"Galeria Luisa Strina",ini:"2026-11-28",fim:"2027-01-30",d:"Pinturas com pigmento extraído da flor Clitoria ternatea. O azul oxida e, com os anos, passa a amarelos, verdes, cinzas e violetas.",img:"img/o-que-fica-depois-que-o-azul-se-vai-galeria-luisa-strina.jpg",cred:"Foto: Ding Musa. Cortesia Luisa Strina"},
{t:"Certas coisas em certos lugares — Pedro Zylbersztajn",a:"Pedro Zylbersztajn",v:"Galeria Luisa Strina",ini:"2026-11-28",fim:"2027-01-30",d:"Duas instalações inéditas criadas para o espaço da galeria. Texto crítico de Marilia Loureiro.",img:"img/certas-coisas-em-certos-lugares-galeria-luisa-strina.webp",cred:"Cortesia Galeria Luisa Strina"},
{t:"Revolta em preto e branco",a:"",v:"Pinakotheke São Paulo",ini:"2026-11-30",fim:"2027-02-27",d:"Curadoria de Shannon Botelho. 62 obras de 50 artistas em torno do Salão Preto e Branco, de 1954, com documentos e fotografias da época.",img:"img/revolta-em-preto-e-branco-pinakotheke-sao-paulo.jpg",cred:"Roberto Burle Marx, José Piquet Carneiro, 1979. Divulgação Pinakotheke"},
{t:"Dança para montanhas — Diego Kohli",a:"Diego Kohli",v:"A Gentil Carioca SP",ini:"2026-11-07",fim:"2027-01-09",d:"Primeira exposição do artista no Brasil, com desenhos e telas feitos a partir de residência na Casa VOA.",img:"img/danca-para-montanhas-a-gentil-carioca-sp.jpg",cred:"Cortesia A Gentil Carioca"},
{t:"Ainda quero mergulhar na distância — Rebeca Carapiá",a:"Rebeca Carapiá",v:"Almeida & Dale | Millan",ini:"2026-11-07",fim:"2027-01-09",d:"Esculturas inéditas de ferro e cobre, da escala das mãos à das árvores. Na unidade da Rua Fradique Coutinho, 1430.",img:"img/ainda-quero-mergulhar-na-distancia-almeida-dale.jpg",cred:"Cortesia Almeida & Dale"},
{t:"Matéria impressa",a:"",v:"Instituto Tomie Ohtake",ini:"2026-11-18",fim:"2027-02-21",d:"Curadoria da equipe de Design do Instituto. Fôlderes de mais de 250 exposições desde 2001, cartazes e livros, nos 25 anos da instituição. Entrada gratuita.",img:"img/materia-impressa-instituto-tomie-ohtake.jpg",cred:"Divulgação Instituto Tomie Ohtake"},
{t:"Sara Ramo: a fúria dos restos vivos",a:"Sara Ramo",v:"Estação Pinacoteca",ini:"2026-11-07",fim:"2027-05-09",d:"Apresentada pela Pinacoteca como a maior exposição da artista no Brasil, com objetos, entulhos e restos transformados em imagens de estranhamento e fantasia (Pina Estação).",img:"img/sara-ramo-estacao-pinacoteca.jpg",cred:"Cortesia Pinacoteca de São Paulo"},
{t:"Electric Feel",a:"Ana Zala, Emer Freire, Fernando Moletta, Henrique Cutait, Lorenzo Muratorio",v:"GRUTA Espaço de Arte Contemporânea",ini:"2026-11-14",fim:"2027-01-09",d:"Coletiva de cinco artistas, com curadoria de Chico Soll.",img:"img/electric-feel-gruta-espaco-de-arte-contemporanea.jpg",cred:"Cortesia GRUTA Espaço de Arte Contemporânea"},
{t:"Oikografías — Fabio Miguez e Raul Mourão",a:"Fabio Miguez, Raul Mourão",v:"Galeria Nara Roesler",ini:"2026-11-12",fim:"2027-01-30",d:"Curadoria de Luis Pérez-Oramas, na sede da Av. Europa.",img:"img/oikografias-nara-roesler.jpg",cred:"Fabio Miguez. Foto: Tatiana Mito. Cortesia Nara Roesler"},
{t:"Southern Conversations",a:"",v:"Galeria Marília Razuk",ini:"2026-11-14",fim:"2027-01-30",d:"Coletiva com texto crítico de Eugênio Viola.",img:"img/southern-conversations-galeria-marilia-razuk.jpg",cred:"Foto: Divulgação / Galeria Marília Razuk"},
{t:"Entre nós e as coisas",a:"Cassio Michalany, Célia Euvaldo, Elizabeth Jobim, João Trevisan, Matheus Machado, Renata Tassinari",v:"Casa de Cultura do Parque",ini:"2026-11-14",fim:"2027-03-07",d:"Coletiva de seis artistas na Galeria do Parque.",img:"img/entre-nos-e-as-coisas-casa-de-cultura-do-parque.jpg",cred:"Foto: Maria Eduarda Rezende / Casa de Cultura do Parque"},
{t:"Dois de paus — David Almeida e Mauricio Parra",a:"David Almeida, Mauricio Parra",v:"Casa de Cultura do Parque",ini:"2026-11-14",fim:"2027-03-07",d:"Mostra de pintura sobre representação e abstração, no Gabinete.",img:"img/dois-de-paus-casa-de-cultura-do-parque.jpg",cred:"David Almeida, Sem título, 2023 (foto: Sérgio Guerini) e Mauricio Parra, The school backyard, 2014 (foto: Raphaela Campano)"},
{t:"Linhas de origem — Kaya Agari",a:"Kaya Agari",v:"Casa de Cultura do Parque",ini:"2026-11-14",fim:"2027-03-07",d:"Kaya Agari geometriza a fauna e a flora brasileiras, no Projeto 280x1020.",img:"img/linhas-de-origem-casa-de-cultura-do-parque.jpg",cred:"Foto: Samuel Esteves / Casa de Cultura do Parque"},
{t:"O Avesso — Kim Gordon e Valentina Liernur",a:"Kim Gordon, Valentina Liernur",v:"Mazzucchelli Cardoso",ini:"2026-11-14",fim:"2027-01-30",d:"Duas pintoras em sintonia: Kim Gordon, com figuras de jovens mulheres em acrílica dentro de molduras ovais, e a argentina Valentina Liernur, com telas rasgadas, nós e fitas. Cerca de 15 trabalhos, texto crítico de Giovana Madalosso. Abertura em 14 de novembro, das 12h às 17h, com a presença de Kim Gordon.",img:"img/o-avesso-mazzucchelli-cardoso.jpg",cred:"Cortesia Mazzucchelli Cardoso",img2:"img/o-avesso-mazzucchelli-cardoso-2.jpg",img3:"img/o-avesso-mazzucchelli-cardoso-3.jpg"},
{t:"Brasil das Múltiplas Faces",v:"Itaú Cultural",ini:"2025-10-22",fim:"2027-10-31",d:"Mostra de longa duração com obras do acervo do Itaú Cultural. Entrada gratuita.",img:"img/brasil-das-multiplas-faces-itau-cultural.webp",cred:"Emiliano di Cavalcanti, Vendedoras de Peixe, 1952. Divulgação Itaú Cultural"},
{t:"Casa María Lionza — Sol Calero",a:"Sol Calero",v:"MASP",ini:"2026-07-03",fim:"2027-01-30",d:"Pavilhão no Vão Livre em dezesseis cores, com padrões pintados à mão e mosaicos, em referência a Lina Bo Bardi e às fachadas nordestinas. Curadoria de Adriano Pedrosa e Laura Cosendey.",img:"img/casa-maria-lionza-masp-vao-livre.jpg",cred:"Foto: Eduardo Ortega. Cortesia MASP",img2:"img/casa-maria-lionza-masp-vao-livre-2.jpg"},
{t:"Histórias Latino-Americanas",v:"MASP",ini:"2026-09-04",fim:"2027-01-31",d:"Coletiva internacional em cinco núcleos temáticos sobre a construção histórica da ideia de América Latina. Curadoria de Amanda Carneiro e Julieta González, curadora-adjunta do MASP, com assistência de Teo Teotonio.",img:"img/historias-latino-americanas-masp.jpg",cred:"Foto: Divulgação / MASP"},
/* img/flores-e-vasos.jpg tirada em 23/09: e um padrao de azulejo circular, nao
   flor nem vaso — nao bate com a descricao nem com nenhum dos tres fotografos
   creditados. Apareceu errada no salao de 25/09 (a parede pendurou a mesma
   imagem que ja tinha passado por todas as medidas, sem ninguem checar SE ERA
   a obra). Achar a reproducao certa com a Luciana Brito antes de repor. */
{t:"Uma Obra: Pintura sem fim",a:"Gui Teixeira",v:"Pinacoteca de São Paulo",ini:"2026-07-04",fim:"2028-01-31",d:"Terceira edição do projeto Uma Obra: uma parede de carpete recebe centenas de peças de feltro colorido que o público move e recompõe (Pina Luz). Colaboração do artista Gui Teixeira.",img:"img/uma-obra-pintura-sem-fim-pinacoteca-de-sao-paulo.jpg",cred:"Cortesia Pinacoteca de São Paulo"},
{t:"Beatriz Milhazes: gravuras do acervo da Pinacoteca",a:"Beatriz Milhazes",v:"Estação Pinacoteca",ini:"2026-05-16",fim:"2027-03-14",d:"27 gravuras feitas entre 1996 e 2019 com a Durham Press (Pina Estação).",img:"img/beatriz-milhazes-gravuras-do-acervo-da-pinacoteca-estacao-pi.webp",cred:"Beatriz Milhazes, O pato, 1996. Foto: Cortesia da artista e Pinacoteca de São Paulo",foco:50},
{t:"Ibirapema — Olinda Tupinambá",a:"Olinda Tupinambá",v:"Pinacoteca de São Paulo",ini:"2026-04-11",fim:"2026-12-27",d:"Filme de 2022 comissionado para a mostra Atos Modernos, com a transformação em onça como método. Curadoria de Ana Paula Lopes."},
{t:"Mundo Pequeno — Martin Parr",a:"Martin Parr",v:"Centro Cultural FIESP",ini:"2026-10-15",fim:"2027-04-04",d:"45 fotografias de Martin Parr (Magnum Photos) sobre turismo de massa, consumo e a obsessão de provar que se esteve ali, mostradas pela primeira vez no Brasil, com projeções e fotolivros. Curadoria de João Kulcsár. Terça a domingo, das 10h às 20h.",img:"img/mundo-pequeno-fiesp.jpg",cred:"Vista da exposição. Cortesia Centro Cultural FIESP"},
{t:"39º Panorama da Arte Brasileira: Depois que tudo foi dito",v:"MAM São Paulo",ini:"2026-09-12",fim:"2027-01-10",d:"Curadoria de Diane Lima, com 33 artistas de 13 estados. A mostra marca o retorno do museu à sede do Ibirapuera após a reforma da marquise.",img:"img/39-panorama-mam-vista.jpg",cred:"Vista da exposição. Cortesia MAM São Paulo",img2:"img/39-panorama-mam-vista-2.jpg"},
{t:"Constelação em trânsito: uma escuta cartográfica",v:"Galpão da Lapa",ini:"2025-09-06",fim:"2027-03-01",d:"Mostra de longa duração da coleção privada de arte contemporânea brasileira do Galpão da Lapa, organizada em três eixos - Arquiteturas do Inconsciente, Geometrias do Sul e Topologias do Orgânico - a partir de uma escuta do próprio acervo. Visitas guiadas gratuitas mediante agendamento, quintas e sábados.",img:"img/constelacao-em-transito-uma-escuta-cartografica-galpao-da-la.jpg",cred:"Cortesia Galpão da Lapa",foco:50},

/* --- confirmadas na fonte primária em 14/09/2026, casas já mapeadas sem nada em cartaz na base --- */

/* --- casas novas mapeadas hoje: mostra atual confirmada na fonte --- */

/* --- 91 de 125 casas sem nada em cartaz (23/09/2026): apuração de 50 casas
   com sinal no site, em 5 frentes paralelas. 18 mostras confirmadas na fonte
   primária, cada uma abrindo casa nova na base ou corrigindo uma já mapeada.
   Uma delas (Paço das Artes) ainda não abriu — fica registrada certa e o
   `check.js`/`destaque.js` já sabem lidar com `ini` no futuro. */
{t:"Marlene Barros: tecitura do feminino",a:"Marlene Barros",v:"CCBB São Paulo",ini:"2026-08-26",fim:"2027-01-25",d:"Reúne 15 obras entre esculturas, bordados, crochês, instalações e objetos que discutem a feminilidade como construção histórica, social e cultural; curadoria de Betânia Pinheiro.",img:"img/marlene-barros-tecitura-do-feminino-ccbb-sao-paulo.jpg",cred:"Cortesia CCBB São Paulo",foco:35},
{t:"Fernando Lemos: quanto mais desejo, mais invento o que vejo",a:"Fernando Lemos",v:"IMS Paulista",ini:"2026-09-19",fim:"2027-02-07",d:"Retrospectiva do centenário de nascimento de Fernando Lemos (1926–2019), com cerca de 400 itens entre fotografias, desenhos, projetos gráficos e poesia produzidos ao longo de 70 anos; curadoria de Thyago Nogueira.",img:"img/fernando-lemos-quanto-mais-desejo-mais-invento-o-que-vejo-im.webp",cred:"Fernando Lemos, Eu, poeta. Arquivo Fernando Lemos / Acervo Instituto Moreira Salles"},
{t:"Afríquia: o artista como colecionador",a:"",v:"Museu Afro Brasil Emanoel Araujo",ini:"2026-06-26",fim:"2027-01-31",d:"Reúne mais de 200 obras e materiais de arquivo — esculturas, pinturas, máscaras, fotografias, livros, discos e têxteis, com destaque para peças da Nigéria e do Benin — mostrando como Emanoel Araujo formou o acervo de arte africana do museu. Curadoria de Gabrielle Nascimento.",img:"img/afriquia-o-artista-como-colecionador-museu-afro-brasil-emanoel-araujo.jpg",cred:"Foto: Michel Silva. Divulgação Museu Afro Brasil"},
/* confirmado no Instagram (@vazio_criativo_, 23/09/2026), checagem manual.
   Só cartaz disponível, sem imagem de obra. */
/* confirmado no Instagram (@mits.galeria, 23/09/2026). Curadoria e lista
   de artistas apareciam no cartaz mas cortados/ilegiveis no zoom -- nao
   incluidos, para nao chutar nome. */
/* confirmado no Instagram (@espacorepublica, 25/09/2026). Lista de artistas
   tirada do cartaz da 2a edicao (imagem do post); flyer tipografico, sem
   imagem de obra disponivel. */
/* confirmado no Instagram (@galeriasuperficie, 17 e 23/09/2026). */
/* confirmado no Instagram (@massape_projetos, 21/09/2026). */
{t:"Pablo Delano: Museu da Antiga Colônia",a:"Pablo Delano",v:"MASP",ini:"2026-10-30",fim:"2027-01-31",d:"Individual no Edifício Lina Bo Bardi, com curadoria de Adriano Pedrosa e Fernando Oliva.",img:"img/pablo-delano-museu-da-antiga-colonia-masp.webp",cred:"Pablo Delano, As duas bandeiras (2020-em processo). Divulgação MASP",foco:50},
{t:"Rosa Elena Curruchich: crônicas de Comalapa",a:"Rosa Elena Curruchich",v:"MASP",ini:"2026-10-30",fim:"2027-04-04",d:"Primeira mostra da artista guatemalteca no Brasil: mais de 80 obras de pequeno formato. Curadoria de Yudi Rafael e Guilherme Giufrida.",img:"img/rosa-elena-curruchich-cronicas-de-comalapa-masp.webp",cred:"Rosa Elena Curruchich, Van a escoger capitana del nuevo año, c. 1980. Acervo MASP. Foto: Eduardo Ortega",foco:53,img2:"img/rosa-elena-curruchich-cronicas-de-comalapa-masp-2.jpg"},
{t:"O tudo e o todo — André Vargas",a:"André Vargas",v:"Casa de Cultura do Parque",ini:"2026-10-03",fim:"2027-04-25",d:"Oito bandeiras feitas a partir de paramentas de orixás formam as palavras TUDO e TODO na fachada, na edição do Dando Bandeira. Quarta a domingo, 11h às 18h.",img:"img/o-tudo-e-o-todo-casa-de-cultura-do-parque.webp",cred:"Cortesia Casa de Cultura do Parque"},
{t:"Metragens — Pablo Accinelli e Gustavo Silvamaral",a:"Pablo Accinelli, Gustavo Silvamaral",v:"Casa de Cultura do Parque",ini:"2026-10-03",fim:"2027-04-25",d:"Projeto concebido em colaboração, no programa No Deck, com vidro, metal e utensílios de limpeza. Texto crítico de Omar Porto. Quarta a domingo, 11h às 18h.",img:"img/metragens-casa-de-cultura-do-parque.webp",cred:"Cortesia Casa de Cultura do Parque"},
{t:"Marília Mendonça: Sentimento Louco",a:"",v:"MIS — Museu da Imagem e do Som",ini:"2026-10-09",fim:"2027-01-25",d:"Primeira grande exposição sobre a trajetória de Marília Mendonça, com memórias, objetos pessoais, música e audiovisual.",img:"img/marilia-mendonca-sentimento-louco-mis-museu-da-imagem-e-do-s.jpg",cred:"Cortesia MIS — Museu da Imagem e do Som"},
{t:"NZO: Memórias Afro-brasileiras",a:"",v:"Museu Afro Brasil Emanoel Araujo",ini:"2026-09-26",fim:"2027-02-28",d:"Primeira exposição da Rede de Acervos Afro-brasileiros, com curadoria compartilhada e mais de 150 obras e registros de diferentes regiões do país.",img:"img/nzo-memorias-afro-brasileiras-museu-afro-brasil-emanoel-araujo.jpg",cred:"Divulgação Museu Afro Brasil"},
{t:"Jacqueline Humphries e JH Studio",a:"Jacqueline Humphries, Peter Granados, Paul Kopkau, Ciccio",v:"Auroras",ini:"2026-10-17",fim:"2027-01-16",d:"Primeira exposição de Humphries no Brasil, com pinturas e seis livros de artista, e obras de três artistas do seu ateliê. Abertura em 17 de outubro, das 14h às 17h, com performance de Arto Lindsay às 16h. Em cartaz até 16 de janeiro de 2027.",img:"img/jacqueline-humphries-e-jh-studio-auroras.jpg",cred:"Cortesia Auroras"},
{t:"Pequenos Afetos",a:"",v:"Farol Santander",ini:"2026-10-16",fim:"2027-01-10",d:"Nova exposição temporária do Farol Santander, que estreia em 16 de outubro. Visitação de terça a domingo, das 9h às 20h, com última entrada às 19h.",img:"img/pequenos-afetos-farol-santander.jpg",cred:"Cortesia Farol Santander"},
{t:"Belezas Brasileiras",a:"Adriano Gambarini, Gabriel Bonatto, Ricardo Rojas, Toni Pires",v:"MIS — Museu da Imagem e do Som",ini:"2026-10-13",fim:null,d:"Quatro ensaios fotográficos percorrem a Caatinga, a Serra da Mantiqueira, a paisagem urbana paulistana e cenas do cotidiano. Abertura em 13 de outubro, às 19h; encerramento não divulgado.",img:"img/belezas-brasileiras-mis-museu-da-imagem-e-do-som.jpg",cred:"Cortesia MIS — Museu da Imagem e do Som"},
{t:"Troca de segredos — Barrão",a:"Barrão",v:"Fortes D'Aloia & Gabriel — Galeria",ini:"2026-11-03",fim:"2027-01-16",d:"Esculturas feitas de fragmentos de porcelana de objetos decorativos e utilitários coletados em feiras de usados, e aquarelas do mesmo pensamento escultórico. Abertura em 3 de novembro, das 18h às 21h.",img:"img/troca-de-segredos-fortes-d-aloia-gabriel-galeria.jpg",cred:"Cortesia Fortes D'Aloia & Gabriel",img2:"img/troca-de-segredos-fortes-d-aloia-gabriel-galeria-2.jpg"},
{t:"Atrás da superfície — Paulo Monteiro",a:"Paulo Monteiro",v:"Mendes Wood DM — Casa Iramaia",ini:"2026-11-07",fim:"2027-01-29",d:"Grupo de pinturas de pequeno formato que revisitam a linha desenhada, com cor construída em camadas, umas transparentes e outras densas. Abertura em 7 de novembro.",img:"img/atras-da-superficie-mendes-wood-dm-casa-iramaia.webp",cred:"Cortesia Mendes Wood DM",foco:50,img2:"img/atras-da-superficie-mendes-wood-dm-casa-iramaia-2.jpg"},
{t:"Caleidoscópio Xapiri Yanomami — Leão Serva",a:"Leão Serva",v:"MIS — Museu da Imagem e do Som",ini:"2026-10-28",fim:"2027-01-04",d:"Curadoria de Ricardo Corrêa. Cerca de trinta fotografias feitas com celular na comunidade de Xihopi, rio Demini, nos trinta anos da homologação da Terra Indígena Yanomami, em 2022. Abertura em 28 de outubro, às 19h.",img:"img/caleidoscopio-xapiri-yanomami-mis-museu-da-imagem-e-do-som.jpg",cred:"Divulgação MIS"},
{t:"Encantário Ibejis: Salve as crianças!",a:"",v:"Museu Afro Brasil Emanoel Araujo",ini:"2026-10-31",fim:"2027-02-28",d:"Curadoria de Vera Nunes e cocuradoria de Camila Tuon e Gabriela de Paula. Inspirada nos Ibejis, nos Erês e em outros seres encantados. Abertura em 31 de outubro, às 11h.",img:"img/encantario-ibejis-salve-as-criancas-museu-afro-brasil-emanoel-araujo.jpg",cred:"Foto: Lara Pereira. Divulgação Museu Afro Brasil"},
{t:"Diáfana — Gretta Sarfaty",a:"Gretta Sarfaty",v:"Museu Judaico de São Paulo",ini:"2026-11-13",fim:"2027-04-11",d:"Curadoria de Patricia Wagner, com apoio da Central Galeria. Mais de 50 trabalhos percorrem seis décadas da artista, em fotografia, performance, vídeo e pintura. Inédita no museu.",img:"img/diafana-gretta-sarfaty-museu-judaico-de-sao-paulo.jpg",cred:"Cortesia Museu Judaico de São Paulo"},
{t:"Hino às galáxias — Ivan Campos",a:"Ivan Campos",v:"Almeida & Dale | Millan",ini:"2026-11-07",fim:"2027-01-09",d:"Primeira mostra panorâmica do artista em São Paulo, com curadoria de Lisette Lagnado. Reúne obras inéditas e pinturas feitas desde os anos 1990. Abertura em 7 de novembro, das 11h às 15h, na Rua Fradique Coutinho, 1430.",img:"img/hino-as-galaxias-almeida-dale.jpg",cred:"Cortesia Almeida & Dale"},
{t:"Amarelinha — Alice Shintani",a:"Alice Shintani",v:"Almeida & Dale | Millan",ini:"2026-11-07",fim:"2027-01-09",d:"Primeira individual da artista na galeria, com texto crítico de José Augusto Ribeiro. Pinturas novas em grande formato e fitas amarelas de demarcação que traçam uma amarelinha no piso. Abertura em 7 de novembro, das 11h às 15h, na Rua Fradique Coutinho, 1360.",img:"img/amarelinha-almeida-dale.jpg",cred:"Cortesia Almeida & Dale"},
{t:"Voice Leading — Peter Shear",a:"Peter Shear",v:"Mendes Wood DM — Casa Iramaia",ini:"2026-11-07",fim:"2027-01-29",d:"Pinturas reunidas em pares, a partir da percepção do artista de que havia duplas entre seus trabalhos, com motivos que reaparecem de forma levemente diferente. Abertura em 7 de novembro.",img:"img/voice-leading-mendes-wood-dm-casa-iramaia.jpg",cred:"Cortesia Mendes Wood DM"},
{t:"Kansai Noguchi e Syotatsu",a:"Kansai Noguchi, Syotatsu",v:"Mendes Wood DM",ini:"2026-11-28",fim:"2027-01-29",d:"Mostra de dois artistas que reúne as cerâmicas de Noguchi, de tradição oleira japonesa antiga, e as obras de Syotatsu com sol, lua e estrelas. Abertura em 28 de novembro, na sede da Barra Funda.",img:"img/kansai-noguchi-e-syotatsu-mendes-wood-dm.webp",cred:"Cortesia Mendes Wood DM"},
{t:"A Ressaca da democracia — Alexander Apóstol",a:"Alexander Apóstol",v:"Galeria Raquel Arnaud",ini:"2026-11-12",fim:"2027-03-06",d:"Primeira individual do artista venezuelano no Brasil, com texto crítico de Ana Maria Maia. Dois trabalhos partem do abstracionismo geométrico para tratar da fragilidade política da Venezuela. Abertura em 12 de novembro, das 18h às 21h; encerramento não divulgado.",img:"img/a-ressaca-da-democracia-galeria-raquel-arnaud.jpg",cred:"Cortesia Galeria Raquel Arnaud"},
{t:"Residência Fause Hauten: Um artista em processo",a:"Fause Hauten",v:"CCBB São Paulo",ini:"2026-11-25",fim:"2027-01-25",d:"Inclui a mostra Aquilo que não foi, com 28 obras de 2026 e curadoria de Daniel Rangel. Estreia no Espaço Anexo do CCBB em 25 de novembro e fica em cartaz junto com a mostra de Marlene Barros. O centro abre todos os dias, exceto terças, das 9h às 20h.",img:"img/residencia-fause-hauten-um-artista-em-processo-ccbb-sao-paul.jpg",cred:"Cortesia CCBB São Paulo"},
{t:"Tomie Ohtake – O sol daqui",a:"Tomie Ohtake",v:"Instituto Tomie Ohtake",ini:"2026-11-18",fim:"2027-02-21",d:"Reúne cerca de 150 itens, entre eles cerca de 100 pinturas, ao longo de mais de seis décadas de produção da artista. Curadoria de Ana Roman, Ariana Nuala, Sabrina Fontenele e Tálisson Melo.",img:"img/tomie-ohtake-o-sol-daqui-instituto-tomie-ohtake.jpg",cred:"Cortesia Instituto Tomie Ohtake"},
{t:"Emanoel Araujo – Ventos do Benim",a:"Emanoel Araujo",v:"Museu Afro Brasil Emanoel Araujo",ini:"2026-11-20",fim:"2027-02-21",d:"Fotografias de um arquivo de cerca de 600 imagens que Emanoel Araujo fez em viagens ao Benim, na África Ocidental, entre 2007 e 2013.",img:"img/emanoel-araujo-ventos-do-benim-museu-afro-brasil-emanoel-araujo.jpg",cred:"Divulgação Museu Afro Brasil"},
{t:"Hyundai Translocal Series: Via Satélite – Diálogos com Nam June Paik – biarritzzz, Christine Sun Kim, Jane Jin Kaisen e Vivian Caccuri",a:"biarritzzz, Christine Sun Kim, Jane Jin Kaisen, Vivian Caccuri",v:"Pinacoteca Contemporânea",ini:"2026-11-28",fim:"2027-04-18",d:"Segunda parte da retrospectiva de Nam June Paik no Pina Contemporânea, com quatro artistas em diálogo com o pioneiro da videoarte. A performance Knots and Folds II, de Jane Jin Kaisen, abre a etapa em 28 de novembro.",img:"img/hyundai-translocal-series-via-satelite-dialogos-com-nam-june.jpg",cred:"Foto: Coleção Nam June Paik Art Center, ⓒ Nam June Paik Estate / Pinacoteca Contemporânea"},
{t:"Le Amazzoni — Elisa Sighicelli",a:"Elisa Sighicelli",v:"Galeria Leme",ini:"2026-11-18",fim:"2027-02-05",d:"Doze fotografias de detalhes de esculturas greco-romanas de Amazonas, impressas diretamente sobre pedra travertino.",img:"img/le-amazzoni-elisa-sighicelli-galeria-leme.jpg",cred:"Elisa Sighicelli, Ephesia (2026). Cortesia Galeria Leme",img2:"img/le-amazzoni-elisa-sighicelli-galeria-leme-2.jpg"},
{t:"Fóssil Ficção — Diego Bianchi",a:"Diego Bianchi",v:"Galeria Vermelho",ini:"2026-11-28",fim:"2027-01-30",d:"Primeira individual do artista argentino na galeria, com esculturas feitas de objetos e materiais descartados. A galeria fica em recesso até 10 de janeiro.",img:"img/fossil-ficcao-diego-bianchi-galeria-vermelho.jpg",cred:"Cortesia Galeria Vermelho"},
{t:"Sequência ritmada — Melissa de Oliveira",a:"Melissa de Oliveira",v:"Galeria Vermelho",ini:"2026-11-28",fim:"2027-01-30",d:"Fotografias de cortes de cabelo da série Cada Cabeça é um Mundo, com organização de Gabriel Zimbardi. A galeria fica em recesso até 10 de janeiro.",img:"img/sequencia-ritmada-melissa-de-oliveira-galeria-vermelho.jpg",cred:"Cortesia Galeria Vermelho"},
{t:"Ensaios da Permanência",a:"Anna Guerra, Desirée Hirtenkauf, Lucas Quintas, Luiz 83, Pedro Hórak",v:"Galeria Tato",ini:"2026-12-12",fim:"2027-01-16",d:"Coletiva com curadoria de Rafael Tenius, que reúne cinco artistas na sede da galeria.",img:"img/ensaios-da-permanencia-galeria-tato.jpg",cred:"Cortesia Galeria Tato"},
{t:"Coisas que brilham no escuro e/ou My Secret Life — Leandersson",a:"Leandersson",v:"Galeria Tato",ini:"2026-12-12",fim:"2027-01-16",d:"Individual com obras de 2020 a 2026, dentro do Dark Room, programação da galeria voltada à arte erótica.",img:"img/coisas-que-brilham-no-escuro-leandersson-galeria-tato.jpg",cred:"Cortesia Galeria Tato"},
{t:"Da Xilogravura à Impressão 3D",a:"",v:"Galeria Tato",ini:"2026-12-12",fim:"2027-01-16",d:"Coletiva de 11 artistas que participaram da Clínica para Artistas 26, com curadoria de Rejane Cintrão.",img:"img/da-xilogravura-a-impressao-3d-galeria-tato.jpg",cred:"Divulgação Galeria Tato"},
{t:"Mundos em Construção",a:"",v:"MuBE",ini:"2026-12-19",fim:"2027-03-28",d:"Arte e arquitetura lado a lado no prédio de Paulo Mendes da Rocha. Coletiva com curadoria de Guilherme Wisnik, com obras de Carmela Gross e José Bernnô, entre outros. Entrada gratuita.",img:"img/mundos-em-construcao-mube.jpg",cred:"Vista da mostra. Divulgação JPG.ARQ"},
{t:"SPPARIS 5 anos e Feira de Arte e Moda do Nucle1",a:"Alexandre Puga, Aliados, André Crespo, Andréa Tolaini, Bruno Pastore, Bugre, Carol Murayama, Cibele Furtado, Clara Imperatrice, Du Silva, Enivo, Erika Mizutani, Eture, Faby Magalhães, Federico Guerreros, Host, Izu, Jacaré, Karim, Lala Luz, Leonardo Göben, Liada, Lobot, Mateus Bailon, Pecks, Ronaldo, Rubem Abrão, Russo 1003PV, Tché Ruggi, Thiago Goms, Veracidade, Zaia, Zé Luís",v:"Nucle1",ini:"2026-12-12",fim:"2026-12-12",d:"No aniversário da SPPARIS, desfile e exposição da marca, feira de moda e obras de 33 artistas, com opções de até R$ 1.000. Leonardo Göben mostrou doze pinturas que formam uma animação. Na feira de moda: Blackuda Toy Art, Bípedes, Caos, Desce do Muro, Kwok + CdCoisinhas, Mantas e Mantos, Moffo, Momotaro.Lab, Opo, Razante.Lab e Strikinglyaffectstyle.",img:"img/feira-arte-moda-nucle1.webp",cred:"Obras e foto: Leonardo Göben"},
{t:"Zona Serigráfica",a:"Cristiano Kana",v:"Choque Cultural",ini:"2026-11-28",fim:null,junto:"zona-serigrafica",d:"Cristiano Kana imprime gravuras de outros artistas na Fullhouse, o ateliê de serigrafia dele. A mostra é uma só e está em duas galerias ao mesmo tempo. Curadoria de Baixo Ribeiro e do próprio Kana.",img:"img/zona-serigrafica-choque-cultural.jpg",cred:"Cortesia Choque Cultural"},
{t:"Zona Serigráfica",a:"Cristiano Kana",v:"A7MA Galeria",ini:"2026-11-28",fim:null,junto:"zona-serigrafica",d:"Cristiano Kana imprime gravuras de outros artistas na Fullhouse, o ateliê de serigrafia dele. A mostra é uma só e está em duas galerias ao mesmo tempo. Curadoria de Baixo Ribeiro e do próprio Kana.",img:"img/zona-serigrafica-choque-cultural.jpg",cred:"Cortesia Choque Cultural"},
{t:"Rosa Magalhães: Esplendor Caleidoscópico",a:"Rosa Magalhães",v:"Sesc Pompeia",ini:"2026-11-12",fim:"2027-03-07",d:"Croquis, aquarelas, alegorias e fantasias da carnavalesca Rosa Magalhães.",img:"img/rosa-magalhaes-esplendor-caleidoscopico-sesc-pompeia.jpg",cred:"Divulgação Sesc São Paulo",vista:true},
{t:"Trocas e Olhares 2",a:"",v:"Sesc Santana",ini:"2026-10-08",fim:"2027-01-25",d:"Recorte do Acervo Sesc de Arte com obras que passaram pelas Bienais Naïfs do Brasil.",img:"img/trocas-e-olhares-2-sesc-santana.jpg",cred:"Obra do Acervo Sesc de Arte. Divulgação Sesc Santana, via Musea"},
{t:"RUA: Substantivo feminino",a:"",v:"Sesc Santo Amaro",ini:"2026-08-08",fim:"2027-02-28",d:"Exposição em diversos espaços da unidade. Visitação de terça a sexta, das 10h30 às 21h; sábados, domingos e feriados, das 11h às 18h.",img:"img/rua-substantivo-feminino-sesc-santo-amaro.jpg",cred:"Bianca Habib. Foto Prata Design"},
{t:"Memórias Uchinanchu",a:"",v:"Sesc Casa Verde",ini:"2026-08-22",fim:"2027-01-31",d:"Mural sobre a cultura de Okinawa.",img:"img/memorias-uchinanchu-sesc-casa-verde.jpg",cred:"Divulgação Sesc São Paulo"},
{t:"NÓS: Arte & Ciência por Mulheres",a:"",v:"Sesc Casa Verde",ini:"2026-09-12",fim:"2027-01-31",d:"Homenagem à trajetória científica, intelectual e artística das mulheres, e a como essa produção foi apagada ao longo da história.",img:"img/nos-arte-e-ciencia-por-mulheres-sesc-casa-verde.jpg",cred:"Cala a boca já morreu, Ana Teixeira. Divulgação Sesc Casa Verde"},
{t:"Galeno, o mistério do simples",a:"Francisco Galeno",v:"Caixa Cultural São Paulo",ini:"2026-11-06",fim:"2027-02-07",d:"Individual de Francisco Galeno, com curadoria de Paulo Herkenhoff.",img:"img/galeno-o-misterio-do-simples-caixa-cultural-sao-paulo.jpg",cred:"Foto: Guto Valentin. Divulgação Caixa Cultural"},
{t:"Cosmo/Chão",a:"",v:"Sesc Avenida Paulista",ini:"2026-11-19",fim:"2027-07-25",d:"Obras em diálogo com o ceramista pernambucano Francisco Brennand. Curadoria de Gleyce Kelly Heitor e Germano Dushá.",img:"img/cosmo-chao-sesc-avenida-paulista.jpg",cred:"Foto: Fred Jordão. Divulgação Sesc São Paulo"},
{t:"Do Pranto o Oceano, e Nadamos no Amor — Zéh Palito",a:"Zéh Palito",v:"Sesc Belenzinho",ini:"2026-11-10",fim:"2027-06-27",d:"Pinturas, esculturas, objetos e instalações do artista, com curadoria de Daniel Rangel.",img:"img/do-pranto-o-oceano-e-nadamos-no-amor-sesc-belenzinho.jpg",cred:"Obra de Zéh Palito. Divulgação Sesc São Paulo"},
{t:"KAABOK – Nós Existimos em Todos os Lugares",a:"Coletivo ORIAN",v:"Sesc 24 de Maio",ini:"2026-10-20",fim:"2027-01-17",d:"Exposição do Coletivo ORIAN na unidade da República, com fotografias entre os trabalhos.",img:"img/kaabok-nos-existimos-em-todos-os-lugares-sesc-24-de-maio.jpg",cred:"Tatiane Ursulino. Divulgação Sesc São Paulo"},
{t:"Margem de Dentro – Não vi o bastante do que pensei ter visto demais",a:"",v:"Sesc Ipiranga",ini:"2026-10-03",fim:"2027-05-09",d:"Exposição com curadoria de Claudinei Roberto da Silva na unidade do Ipiranga.",img:"img/margem-de-dentro-sesc-ipiranga.jpg",cred:"Divulgação Sesc Ipiranga"},
{t:"Ecomusica: sons da natureza",a:"Fabio Caramuru, Alexandre Barros",v:"Sesc Vila Mariana",ini:"2026-10-22",fim:"2027-04-25",d:"Percurso de escuta idealizado por Fabio Caramuru e Alexandre Barros, com curadoria de Fernando Limberger.",img:"img/ecomusica-sesc-vila-mariana.jpg",cred:"Foto: Flávio Freire. Cortesia Sesc Vila Mariana"},
{t:"As sete voltas do Tamanduateí",a:"",v:"Sesc Parque Dom Pedro II",ini:"2026-12-19",fim:"2027-07-18",d:"Mostra de abertura da nova unidade do Sesc no centro, sobre o rio Tamanduateí. Curadoria de Eduardo Sterzi e Veronica Stigger.",img:"img/as-sete-voltas-do-tamanduatei-sesc-parque-dom-pedro-ii.jpg",cred:"Tommaso Rada, da série Saudade da garoa (2026). Divulgação Sesc São Paulo"},
{t:"Objeto 360 | Crônicas de Natal: entre objetos, palavras e afetos",a:"",v:"Casa Guilherme de Almeida",ini:"2026-12-22",fim:null,d:"Recorte do acervo da casa em torno das crônicas de Natal. Encerramento não divulgado.",img:"img/objeto-360-cronicas-de-natal-entre-objetos-palavras-e-afetos-casa-guilherme-de-a.jpg",cred:"Cortesia Casa Guilherme de Almeida"},
{t:"História Natural: A Dança dos Monstros — Estúdio Campana",a:"Estúdio Campana",v:"Centro Cultural FIESP",ini:"2026-11-26",fim:"2027-04-25",d:"Móveis e objetos do Estúdio Campana, com curadoria de Marco Sammicheli. Terça a domingo, das 10h às 20h, com entrada gratuita.",img:"img/historia-natural-a-danca-dos-monstros-estudio-campana-centro.jpg",cred:"Foto: Everton Amaro/Fiesp-Sesi",img2:"img/historia-natural-a-danca-dos-monstros-estudio-campana-centro-2.jpg"},
{t:"Traçando Verissimo: o mundo fabuloso do mestre do humor",a:"Luis Fernando Verissimo",v:"Centro Cultural FIESP",ini:"2026-09-24",fim:"2027-02-28",d:"Mais de 300 itens sobre a obra do escritor e cartunista. Terça a domingo, das 10h às 20h, com entrada gratuita.",img:"img/tracando-verissimo-fiesp.jpg",cred:"Foto: Ayrton Vignola e Camilla Carvalho/Sesi-Fiesp"},
{t:"Entrecódigos: imaginação e realidade na era da IA",a:"",v:"Itaú Cultural",ini:"2026-12-03",fim:"2027-03-07",d:"Reúne 27 obras de 30 artistas e um coletivo sobre inteligência artificial. Terça a sábado, das 11h às 20h; domingo e feriado, até 19h.",img:"img/entrecodigos-imaginacao-e-realidade-na-era-da-ia-itau-cultural.jpg",cred:"Cortesia Itaú Cultural"},
{t:"Ocupação Hector Babenco",a:"Hector Babenco",v:"Itaú Cultural",ini:"2026-11-16",fim:"2027-02-14",d:"Mostra dedicada à trajetória do cineasta. Terça a sábado, das 11h às 20h; domingo e feriado, das 11h às 19h. Classificação: 14 anos.",img:"img/ocupacao-hector-babenco-itau-cultural.jpg",cred:"Divulgação Itaú Cultural"},
{t:"Ocupação Luiz Gonzaga",a:"Luiz Gonzaga",v:"Itaú Cultural",ini:"2026-12-16",fim:"2027-04-11",d:"Mostra dedicada à trajetória do músico pernambucano. Terça a sábado, das 11h às 20h; domingo e feriado, das 11h às 19h.",img:"img/ocupacao-luiz-gonzaga-itau-cultural.jpg",cred:"Divulgação Itaú Cultural"},
{t:"Ismael Nery: armadilha moderna",a:"Ismael Nery",v:"Pinacoteca de São Paulo",ini:"2026-09-05",fim:"2027-01-31",d:"Individual dedicada ao pintor modernista, na sede da Pinacoteca na Luz.",img:"img/ismael-nery-armadilha-moderna-pinacoteca-de-sao-paulo.jpg",cred:"Divulgação Pinacoteca de São Paulo",img2:"img/ismael-nery-armadilha-moderna-pinacoteca-de-sao-paulo-2.jpg"},
{t:"Luana Vitra: Bandeira Branca",a:"Luana Vitra",v:"Pinacoteca de São Paulo",ini:"2026-09-05",fim:"2027-03-07",d:"Instalação criada para o Octógono da Pina Luz, com terras-raras entre os materiais.",img:"img/luana-vitra-bandeira-branca-pinacoteca-de-sao-paulo.jpg",cred:"Foto: Rodrigo Reis. Divulgação Pinacoteca de São Paulo"},
{t:"Luiz Roque, Urubu",a:"Luiz Roque",v:"Pinacoteca de São Paulo",ini:"2026-09-05",fim:"2027-01-31",d:"Vídeo do artista apresentado na programação de vídeos do acervo, na sede da Luz.",img:"img/luiz-roque-urubu-pinacoteca-de-sao-paulo.jpg",cred:"Divulgação Pinacoteca de São Paulo"},
{t:"Paulo Pedro Leal: trágico subúrbio",a:"Paulo Pedro Leal",v:"Pinacoteca de São Paulo",ini:"2026-04-11",fim:"2027-01-25",d:"Mais de 50 pinturas do artista, reunidas em individual na sede da Pinacoteca na Luz.",img:"img/paulo-pedro-leal-tragico-suburbio-pinacoteca-de-sao-paulo.jpg",cred:"Divulgação Pinacoteca de São Paulo"},
{t:"Nós, Jovens",a:"",v:"Pinacoteca Contemporânea",ini:"2026-10-07",fim:"2027-06-01",d:"Vinte reproduções de obras feitas por adolescentes da Fundação CASA e de West Yorkshire, na Inglaterra.",img:"img/nos-jovens-pinacoteca-contemporanea.jpg",cred:"Cortesia da Pinacoteca de São Paulo"},
{t:"Língua-Mãe — Pinky Wainer",a:"Pinky Wainer",v:"Museu Judaico de São Paulo",ini:"2026-12-05",fim:"2027-05-30",d:"Sete pinturas da artista no mezanino do museu, com curadoria de Érica Burini.",img:"img/lingua-mae-pinky-wainer-museu-judaico-de-sao-paulo.jpg",cred:"Pinky Wainer. Divulgação Museu Judaico de São Paulo"},
{t:"Gigantes, do tamanho de uma casa — Andréa Tavares",a:"Andréa Tavares",v:"MAB FAAP",ini:"2026-12-01",fim:"2027-02-28",d:"São 99 obras de Andréa Tavares, artista e professora da FAAP por 15 anos, que morreu em 2024. O título veio de uma anotação num caderno dela. Curadoria de Aline van Langendonck e Luana Fortes, colegas da artista.",img:"img/gigantes-andrea-tavares-mab-faap.jpg",cred:"Andréa Tavares. Divulgação MAB FAAP"},
{t:"A pintura em movimento",a:"Julio Le Parc, Lucia Koch, Heinz Mack",v:"Galeria Nara Roesler",ini:"2026-11-12",fim:"2027-01-16",d:"Coletiva com curadoria de Ariel Jiménez, que tem Julio Le Parc, Lucia Koch e Heinz Mack entre os artistas.",img:"img/a-pintura-em-movimento-galeria-nara-roesler.jpg",cred:"Julio Le Parc. Foto: Erika Mayumi. Cortesia Galeria Nara Roesler"},
{t:"Longitudes — Johanna Calle",a:"Johanna Calle",v:"Galeria Marília Razuk",ini:"2026-09-12",fim:"2027-01-30",d:"Individual da artista colombiana, com desenhos e trabalhos sobre papel. A galeria prorrogou a mostra até o fim de janeiro.",img:"img/longitudes-johanna-calle-galeria-marilia-razuk.jpg",cred:"Cortesia Galeria Marília Razuk",vista:true},
{t:"Tudo que paira — Josias Teófilo",a:"Josias Teófilo",v:"MIS — Museu da Imagem e do Som",ini:"2026-12-01",fim:"2027-01-31",d:"Fotografias selecionadas pelo programa Nova Fotografia 2026, do museu.",img:"img/tudo-que-paira-josias-teofilo-mis-museu-da-imagem-e-do-som.jpg",cred:"Josias Teófilo. Divulgação MIS"},
{t:"Sala de vídeo: Edgar Calel",a:"Edgar Calel",v:"MASP",ini:"2026-10-30",fim:"2027-01-31",d:"Trabalhos em vídeo do artista maia-kaqchikel, da Guatemala, na sala de vídeo do museu.",img:"img/sala-de-video-edgar-calel-masp.jpg",cred:"Cortesia MASP"},
{t:"Revista Raça Brasil: 30 Anos",a:"",v:"Museu Afro Brasil Emanoel Araujo",ini:"2026-12-12",fim:"2027-03-21",d:"Três décadas da revista voltada ao público negro, com curadoria de Hamalli Alcântara e Jacqueline Mouradian.",img:"img/revista-raca-brasil-30-anos-museu-afro-brasil.jpg",cred:"Primeira capa da Raça, setembro de 1996. Divulgação"},
{t:"Personagens em Cena",a:"",v:"Museu de Arte Sacra de São Paulo",ini:"2026-11-07",fim:"2027-01-10",d:"Exposição temporária do museu, instalado no Mosteiro da Luz, em cartaz até 10 de janeiro.",img:"img/personagens-em-cena-museu-de-arte-sacra.jpg",cred:"Cortesia Museu de Arte Sacra de São Paulo"},
{t:"Jokerman — Marcelo Pacheco",a:"Marcelo Pacheco",v:"Quadra Galeria",ini:"2026-11-14",fim:"2027-02-04",d:"Individual do artista na sede da galeria em São Paulo, com texto curatorial de José Augusto Ribeiro.",img:"img/jokerman-quadra-galeria.jpg",cred:"Cortesia Quadra Galeria"},
{t:"House of AVAF",a:"assume vivid astro focus",v:"Centro Cultural Sesi Itaquera",ini:"2026-09-20",fim:"2027-02-14",d:"Labirinto inspirado em jogos de cartas, com curadoria de Lia Vissotto, na mostra que abriu o centro cultural.",img:"img/house-of-avaf-centro-cultural-sesi-itaquera.jpg",cred:"Cortesia Casa Triângulo"},
{t:"Sou o Outro do Outro",a:"Es Devlin",v:"Casa Bradesco",ini:"2026-03-15",fim:"2027-01-10",d:"Seis instalações da artista britânica, entre elas um labirinto de espelhos e uma biblioteca, com curadoria de Marcello Dantas. Terça a domingo, das 12h às 20h, com ingresso pago.",img:"img/sou-o-outro-do-outro-casa-bradesco.jpg",cred:"Foto: Nelson Kon. Divulgação Casa Bradesco"},
{t:"Do alto da pedra",a:"Sergio Lucena",v:"Simões de Assis",ini:"2026-11-18",fim:"2027-01-16",d:"Pinturas em que o horizonte vira campo de cor. Partem da lembrança de subir numa pedra na fazenda do avô, na Paraíba, e olhar a Caatinga. Texto de Galciani Neves.",img:"img/do-alto-da-pedra-sergio-lucena-simoes-de-assis.jpg",cred:"Divulgação Simões de Assis"},
{t:"Carandiru",a:"",v:"Galeria Mario Cohen",ini:"2026-12-10",fim:"2027-02-12",d:"Fotografias, documentos e bastidores do filme de Hector Babenco, no mesmo prédio em que o cineasta teve sua produtora nos anos 1990.",img:"img/carandiru-galeria-mario-cohen.jpg",cred:"Foto: Edouard Fraipont"},
{t:"Espelho d’Água",a:"Papelaria",v:"Casa-ateliê Tomie Ohtake",ini:"2026-11-28",fim:"2027-02-28",d:"Boias de cisne, flamingo e unicórnio cobertas de papel, uma a uma, flutuam na piscina da casa. Obra de Fabiola e Cristian Pentagna.",img:"img/espelho-dagua-papelaria-casa-atelie-tomie-ohtake.jpg",cred:"Foto: Ruy Teixeira"},
{t:"Singularidade",a:"",v:"Ewbank&Co",ini:"2026-12-11",fim:"2027-03-01",d:"Coletiva com Acidum Project, Caligrapixo, Clara Leff, Edu Cardoso, Igor Rodrigues, Micaela Puig, René Machado, Ritchelly Oliveira e Sônia Menna Barreto. Curadoria de Roberto Bertani.",img:"img/singularidade-ewbank-co.jpg",cred:"Vista da mostra. Divulgação Ewbank&Co"},
{t:"Recortes da Vestimenta no Brasil",a:"",v:"Fundação Maria Luisa e Oscar Americano",ini:"2026-10-24",fim:"2027-03-01",d:"Cerca de 170 peças originais, de dez coleções, mostram o que a roupa diz sobre quem a veste, dos povos originários ao prêt-à-porter. Curadoria de Celso Lima.",img:"img/recortes-da-vestimenta-oscar-americano.jpg",cred:"Divulgação Fundação Maria Luisa e Oscar Americano"},
{t:"Liberdade: bairro plural",a:"",v:"Museu do Ipiranga",ini:"2026-07-07",fim:"2027-01-31",d:"A história do bairro da Liberdade além do que se conhece dele, com os vários grupos que viveram ali em mais de dois séculos.",img:"img/liberdade-bairro-plural-museu-do-ipiranga.jpg",cred:"Divulgação Museu do Ipiranga"},
{t:"Afropindorama",a:"",v:"Museu Afro Brasil Emanoel Araujo",ini:"2026-10-10",fim:"2027-01-17",d:"Fotografias do acervo do museu e de artistas de hoje, com saberes afrodiaspóricos e indígenas lado a lado. Curadoria de Vera Nunes.",img:"img/afropindorama-museu-afro-brasil.jpg",cred:"Foto: Lara Pereira. Divulgação Museu Afro Brasil"},
];

/* ================= IMERSIVAS =================
Experiencias imersivas comerciais - nao sao mostra com curadoria, sao produto
pago. Entram no escopo do site por decisao do Lucas em 11/08/2026, mas em array
proprio: misturar com EXPOS estragaria a agenda, que e so galeria e museu com
curadoria. Mesma estrutura de EXPOS, mais o campo `valor` (ingresso), que aqui
e obrigatorio. */
const IMERSIVAS = [
{t:"Horizonte de Quéops: Viagem ao Antigo Egito",v:"Espaço Cultura VR",ini:"2025-12-19",fim:"2026-09-21",d:"Expedição imersiva de realidade virtual sobre o Egito Antigo, em parceria com Peter Der Manuelian, egiptólogo de Harvard. Quinta a segunda, 10h-21h20.",valor:"A partir de R$ 88 (meia R$ 44)",addr:"Shopping Cidade São Paulo, Av. Paulista",b:"Bela Vista",fonte:"icarabe.org, espacoculturavr.com.br"},
{t:"O Brasil de Tarsila",a:"Tarsila do Amaral",v:"Nubank Arte Lab",ini:"2026-08-15",fim:"2026-10-31",d:"Maior exposição imersiva já dedicada à artista: cerca de 40 obras em projeção 360° distribuídas por dez salas, com trilha sonora e recursos sensoriais. Marca os 140 anos de nascimento da artista e inaugura o Nubank Arte Lab. Quarta a segunda e feriados, 10h-22h.",valor:"conferir no site - nao divulgado nas fontes consultadas",addr:"Conjunto Nacional, Av. Paulista",b:"Bela Vista",fonte:"dasartes.com.br, jammusical.com"}
];


/* ================= EDITAIS =================
cat: fomento | residencia | premio | chamada
prazo: YYYY-MM-DD · null = fluxo continuo (sem data de encerramento divulgada)
Nunca inventar prazo: se a fonte nao trouxer data, deixe null e explique no campo d. */
const EDITAIS = [
{t:"Exposições 2027 em Campo Largo",org:"Prefeitura de Campo Largo",cidade:"Campo Largo, PR",cat:"chamada",prazo:"2027-01-05",quem:"Maiores de 18 anos, sozinhos ou em grupo",onde:"Brasil",taxa:"gratuita",comeco:"Não exige experiência em exposição.",d:"Prevê 30 projetos para a Casa da Cultura e o Museu Histórico, com duas semanas de mostra cada um. A inscrição é por formulário.",link:"https://campolargo.atende.net/cidadao/noticia/prefeitura-de-campo-largo-abre-inscricoes-para-exposicoes-de-artes-visuais-em-2027",fonte:"Prefeitura de Campo Largo, 25/12/2026"},
{t:"54º Salão Luiz Sacilotto",org:"Prefeitura de Santo André",cidade:"Santo André, SP",cat:"premio",prazo:"2027-01-15",quem:"Artistas e coletivos brasileiros residentes no país, maiores de 18 anos",onde:"São Paulo",taxa:"gratuita",comeco:"O regulamento não exige exposição anterior.",d:"Um dos salões mais antigos do estado. Aceita até três obras feitas a partir de 2024, de pintura a net-art. A primeira fase é toda on-line. Prêmios de R$ 40 mil e R$ 5 mil.",link:"https://culturaz.santoandre.sp.gov.br/oportunidade/2455/",fonte:"regulamento oficial, 25/12/2026"},
{t:"Do Atelier Direto a Você",org:"Parque Global Cultural",cidade:"São Paulo, SP",cat:"fomento",prazo:"2027-01-30",quem:"Brasileiros natos, maiores de 18 anos, residentes no estado de São Paulo",onde:"São Paulo",taxa:"gratuita",comeco:"Só para quem nunca fez individual e não tem galeria.",d:"R$ 30 mil para produzir as obras e a primeira individual montada por eles. Pede de cinco a oito imagens, uma biografia curta e um texto sobre a pesquisa. A vaga é uma só.",link:"https://culturaviva.cultura.gov.br/oportunidade/13396/",tb:["https://dasartes.com.br/de-arte-a-z/parque-global-cultural-abre-edital-de-r-30-mil-para-artistas-iniciantes"],fonte:"Rede Cultura Viva, 25/12/2026"},
{t:"4ª Mostra de Arte Expansão Cultural",org:"Projeto Expansão Cultural",cidade:"Samambaia, DF",cat:"chamada",prazo:"2027-01-04",quem:"Artistas de artes visuais, fotografia, desenho, ilustração, escultura e grafite",onde:"Brasil",taxa:"gratuita",d:"Dois artistas, com cachê de R$ 500 cada, para a mostra de 23 de janeiro. Pede portfólio e de três a cinco fotos.",link:"https://glaunacapital.com/2026/12/18/mostra-de-arte-expansao-cultural-abre-inscricoes-para-artistas-visuais/",fonte:"divulgação do projeto, 25/12/2026"},
{t:"Espaço Fernando Beck 2027",org:"Fundação Cultural Badesc",cidade:"Florianópolis, SC",cat:"chamada",prazo:"2027-01-24",quem:"Artistas de todo o país, maiores de 18 anos",onde:"Brasil",taxa:"gratuita",d:"Quatro exposições de arte contemporânea. Pede projeto da mostra, plano de montagem, currículo e portfólio.",link:"https://fundacaoculturalbadesc.com/edital/",fonte:"edital oficial, 25/12/2026"},
{t:"78º Salão de Abril",org:"Prefeitura de Fortaleza",cidade:"Fortaleza, CE",cat:"premio",prazo:"2027-01-24",quem:"Artistas que nasceram ou moram no Nordeste",onde:"Brasil",taxa:"gratuita",d:"Só para quem nasceu ou mora no Nordeste. Seleciona 40 obras para a mostra de 2027.",link:"https://mapacultural.secult.ce.gov.br/oportunidade/8645/",fonte:"Mapa Cultural do Ceará, 25/12/2026"},
{t:"Seed Award 2027 — Prince Claus Fund",org:"Prince Claus Fund",cidade:"Sem viagem",cat:"premio",prazo:"2027-01-11",quem:"Artistas e agentes culturais com 1 a 5 anos de carreira e pouco ou nenhum apoio institucional",onde:"Exterior",taxa:"gratuita",d:"100 prêmios de 5 mil euros para desenvolver a própria prática, sem ter de viajar. Fecha antes do prazo se chegar a 2 mil inscrições. Formulário em inglês.",link:"https://princeclausfund.nl/awards-and-programmes/seed-award/2027-call-for-applications",fonte:"princeclausfund.nl, 23/12/2026"},
{t:"Edital de Artes Visuais — Museu da Cidade de São Paulo",org:"Secretaria Municipal de Cultura",cidade:"São Paulo, SP",cat:"fomento",prazo:"2027-01-19",quem:"Artistas e coletivos representados por pessoa jurídica",onde:"São Paulo",taxa:"gratuita",d:"Duas instalações inéditas, uma no Beco do Pinto e outra na Capela do Morumbi, com R$ 248 mil cada. Pede portfólio de exposições produzidas pela empresa.",link:"https://www.museudacidade.prefeitura.sp.gov.br/editalartenomuseudacidade/",fonte:"edital 23/2026/SMC, 23/12/2026"},
{t:"Prisma Art Prize, 21ª edição",org:"Il Varco",cidade:"Roma, Itália",cat:"premio",prazo:"2027-04-02",quem:"Artistas de qualquer país e idade, com pintura, desenho ou gravura",onde:"Exterior",custo:"taxa",taxa:"€34 por até 3 obras",d:"Prêmio de €500 para pintura, desenho e gravura. Inscrição de €34 por até três obras. A mostra em Roma, em 2028, não é garantida, e o frete é do artista.",link:"https://www.prismaartprize.com/submit/",fonte:"regulamento oficial, 29/12/2026"},
{t:"Propostas de exposição para o MAB FAAP",org:"Museu de Arte Brasileira da FAAP",cidade:"São Paulo, SP",cat:"chamada",prazo:null,quem:"Artistas, curadores e coletivos",onde:"São Paulo",taxa:"gratuita",d:"O museu recebe propostas de exposição em fluxo contínuo, por formulário online. Não há data de encerramento divulgada.",link:"https://faapinscricao.crmeducacional.com/formulario/2406",fonte:"faap.br/mab"}
];

/* ================= BAIRROS =================
Contagem de casas por bairro, usada na barra do rodapé e no filtro do diretório.

Era escrita à mão e envelhecia: em 20/08 anunciava 19 bairros e uma distribuição
que já não era a do VENUES, e o clique em "Jardins" filtrava só Jardim Paulista,
escondendo Cerqueira César, Jardim América e Jardim Europa. Agora sai do próprio
VENUES e não tem como divergir.

GRUPO_BAIRRO junta o que o leitor lê como um lugar só — "Jardins" é o circuito,
não um bairro do IBGE. Quem não está aqui entra pelo próprio nome. */
const GRUPO_BAIRRO = {
  "Jardim Paulista": "Jardins",
  "Cerqueira César": "Jardins",
  "Jardim América": "Jardins",
  "Jardim Europa":  "Jardins"
};
const bairroDe = v => GRUPO_BAIRRO[v.b] || v.b;
const BAIRRO_COUNTS = Object.entries(
  VENUES.reduce((acc, v) => { const k = bairroDe(v); if (k) acc[k] = (acc[k] || 0) + 1; return acc; }, {})
).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'pt-BR'));
/* ================= EM FOCO =================
Bloco de destaque no topo. Troque quando quiser.
publi:true acrescenta o selo "conteúdo patrocinado" (use sempre que for espaço pago). */
 const FOCO = {
  t: "Igreja dos Remédios — Reconstruindo Memórias",
  v: "Museu de Arte Sacra de São Paulo",
  quem: "",
  txt: "Documentos, pinturas e realidade aumentada recuperam a igreja demolida em 1942 e 1943. Curadoria de Yasmine Machado Lima, Lucas Almeida e Andrew Britt. Abertura em 5 de dezembro, até 28 de março.",
  link: "https://museuartesacra.org.br",
  publi: false
};

/* ================= DESTAQUES JA USADOS =================
Historico do bloco "Em foco", para nao repetir a mesma mostra.
d = dia em que foi destaque (YYYY-MM-DD) · k = "titulo|venue", exatamente como no expo.
A entrada com a data de hoje trava o destaque do dia. Sem ela, o site escolhe sozinho:
primeiro quem abre hoje, depois a abertura mais proxima, ignorando tudo que ja apareceu
em algum dia anterior. Quando o acervo se esgota, o rodizio recomeca.
As entradas de 05/08 fecham o rodizio automatico antigo, que so girava entre as mostras
com imagem e por isso repetia a cada cinco dias.
Em empate de data de abertura, evite galeria que ja esteve em foco nos ultimos 7 dias,
mesmo que isso custe procurar a imagem de divulgacao. */
const DESTAQUES = [
  {d:"2026-12-31", k:"Igreja dos Remédios — Reconstruindo Memórias|Museu de Arte Sacra de São Paulo"},
  {d:"2026-12-30", k:"Carandiru|Galeria Mario Cohen"},
  {d:"2026-12-29", k:"Tudo que paira — Josias Teófilo|MIS — Museu da Imagem e do Som"},
  {d:"2026-12-28", k:"Zona Serigráfica|Choque Cultural"},
  {d:"2026-12-27", k:"Mir Zaynen Do! Estamos aqui! — Yael Bartana|Casa do Povo"},
  {d:"2026-12-26", k:"Ensaios da Permanência|Galeria Tato"},
  {d:"2026-12-25", k:"Objeto 360 | Crônicas de Natal: entre objetos, palavras e afetos|Casa Guilherme de Almeida"},
  {d:"2026-12-24", k:"As sete voltas do Tamanduateí|Sesc Parque Dom Pedro II"},
  {d:"2026-12-23", k:"plano dos desejos — André Felipe Cardoso|Central Galeria"},
  {d:"2026-12-22", k:"Aquilo que nos resiste — Ani Cuenca|Galeria Lume"},
  {d:"2026-12-21", k:"56º Anual de Arte FAAP|MAB FAAP"},
  {d:"2026-12-20", k:"Jesús Soto|MASP"},
  {d:"2026-12-19", k:"Estrada, caminhos retos — Adolfo Estrada|DAN Galeria"},
  {d:"2026-12-18", k:"Hyundai Translocal Series: Via Satélite – Diálogos com Nam June Paik – biarritzzz, Christine Sun Kim, Jane Jin Kaisen e Vivian Caccuri|Pinacoteca Contemporânea"},
  {d:"2026-12-17", k:"Certas coisas em certos lugares — Pedro Zylbersztajn|Galeria Luisa Strina"},
  {d:"2026-12-16", k:"Netso Terego — Ziel Karapotó|Galeria Aura"},
  {d:"2026-12-15", k:"a boca é um lugar — Raphaela Melsohn|Central Galeria"},
  {d:"2026-12-14", k:"Tomie Ohtake – O sol daqui|Instituto Tomie Ohtake"},
  {d:"2026-12-12", k:"Cerne — Oto Ferreira|Verve Galeria"},
  {d:"2026-12-11", k:"The Color of Time — Marina Hachem|Casa Triângulo"},
  {d:"2026-12-10", k:"Misteriosa manhã radiosa — Clara Moreira|Galeria Lume"},
  {d:"2026-12-09", k:"Bicho é gente|Galeria Estação"},
  {d:"2026-12-08", k:"(entre parênteses: a arte de Florian Raiss)|Paço das Artes"},
  {d:"2026-12-07", k:"Lady Snowblood — Sarah Morris|Fortes D'Aloia & Gabriel — Galpão"},
  {d:"2026-12-06", k:"Atrito: arqueologia do presente — Vhils|Galleria Continua São Paulo"},
  {d:"2026-12-05", k:"Revolta em preto e branco|Pinakotheke São Paulo"},
  {d:"2026-12-04", k:"Tédio — Daniel Lannes|Galeria Luis Maluf"},
  {d:"2026-12-02", k:"Lost in Translation (Encontros e desencontros) — Vik Muniz|Casa-ateliê Tomie Ohtake"},
  {d:"2026-12-01", k:"Órbitas Cruzadas|Objeto Particular"},
  {d:"2026-11-30", k:"Brasil das Múltiplas Faces|Itaú Cultural"},
  {d:"2026-11-29", k:"Constelação em trânsito: uma escuta cartográfica|Galpão da Lapa"},
  {d:"2026-11-28", k:"Linhas de origem — Kaya Agari|Casa de Cultura do Parque"},
  {d:"2026-11-27", k:"Casa María Lionza — Sol Calero|MASP"},
  {d:"2026-11-26", k:"Residência Fause Hauten: Um artista em processo|CCBB São Paulo"},
  {d:"2026-11-25", k:"Southern Conversations|Galeria Marília Razuk"},
  {d:"2026-11-24", k:"Electric Feel|GRUTA Espaço de Arte Contemporânea"},
  {d:"2026-11-23", k:"Beatriz Milhazes: gravuras do acervo da Pinacoteca|Estação Pinacoteca"},
  {d:"2026-11-22", k:"39º Panorama da Arte Brasileira: Depois que tudo foi dito|MAM São Paulo"},
  {d:"2026-11-21", k:"Gestos|Galeria Superfície"},
  {d:"2026-11-20", k:"Ocupação JAMAC|Galeria Vermelho"},
  {d:"2026-11-19", k:"Fernando Lemos: quanto mais desejo, mais invento o que vejo|IMS Paulista"},
  {d:"2026-11-18", k:"Beijo de Língua — Nelson Felix|MAC USP"},
  {d:"2026-11-17", k:"Marlene Barros: tecitura do feminino|CCBB São Paulo"},
  {d:"2026-11-16", k:"Amarelinha — Alice Shintani|Almeida & Dale | Millan"},
  {d:"2026-11-15", k:"Kansai Noguchi e Syotatsu|Mendes Wood DM"},
  {d:"2026-11-14", k:"O Avesso — Kim Gordon e Valentina Liernur|Mazzucchelli Cardoso"},
  {d:"2026-11-13", k:"A Ressaca da democracia — Alexander Apóstol|Galeria Raquel Arnaud"},
  {d:"2026-11-12", k:"Coordenadas Improváveis|MITS Galeria"},
  {d:"2026-11-11", k:"Voice Leading — Peter Shear|Mendes Wood DM — Casa Iramaia"},
  {d:"2026-11-10", k:"Trickster — Sérgio Free|A7MA Galeria"},
  {d:"2026-11-09", k:"Diáfana — Gretta Sarfaty|Museu Judaico de São Paulo"},
  {d:"2026-11-08", k:"Ver o mundo — João Luiz Musa|Luciana Brito Galeria"},
  {d:"2026-11-07", k:"Pequenos Afetos|Farol Santander"},
  {d:"2026-11-06", k:"Glauco Rodrigues: devorador de imagens|Galatea"},
  {d:"2026-11-05", k:"Hino às galáxias — Ivan Campos|Almeida & Dale | Millan"},
  {d:"2026-11-04", k:"Pablo Delano: Museu da Antiga Colônia|MASP"},
  {d:"2026-11-03", k:"Jacqueline Humphries e JH Studio|Auroras"},
  {d:"2026-11-02", k:"Deslocar, Desalinhar, Interromper — Antonio Bokel|Galeria Luis Maluf"},
  {d:"2026-11-01", k:"Atrás da superfície — Paulo Monteiro|Mendes Wood DM — Casa Iramaia"},
  {d:"2026-10-31", k:"Pull/Pulso — Marcia Grostein|Luciana Brito Galeria"},
  {d:"2026-10-30", k:"Horizontes do Solo|Ateliê397"},
  {d:"2026-10-29", k:"Mucki Botkay: pinturas bordadas|Galatea"},
  {d:"2026-10-28", k:"Troca de segredos — Barrão|Fortes D'Aloia & Gabriel — Galeria"},
  {d:"2026-10-27", k:"Rosa Elena Curruchich: crônicas de Comalapa|MASP"},
  {d:"2026-10-26", k:"O Vaso de Ojuara — Claudia Marchetti|Zipper Galeria"},
  {d:"2026-10-25", k:"Cardosinho: Acervo Especial|Galeria Estação"},
  {d:"2026-10-24", k:"Khāmoshī — Fernanda Valadares|Galeria Aura"},
  {d:"2026-10-23", k:"Fazendo a América | Making America — Rosângela Rennó|Galeria Vermelho"},
  {d:"2026-10-22", k:"Quarto de hora — Elisa Arruda|AM Galeria"},
  {d:"2026-10-21", k:"O parado das coisas — Felipe Cohen|Almeida & Dale | Millan"},
  {d:"2026-10-20", k:"Sheila Hicks: o que que é isso?|Instituto Tomie Ohtake"},
  {d:"2026-10-19", k:"Espaço Profundo|A Gentil Carioca SP"},
  {d:"2026-10-18", k:"O tudo e o todo — André Vargas|Casa de Cultura do Parque"},
  {d:"2026-10-17", k:"Corrente Contínua — tecfase|Choque Cultural"},
  {d:"2026-10-16", k:"Tábula Opaca — coletiva|Galeria Aura"},
  {d:"2026-10-15", k:"Shh... — Edgard de Souza|Galeria Vermelho"},
  {d:"2026-10-14", k:"Aquilo Que Não Cabe — Jessica Costa|Zipper Galeria"},
  {d:"2026-10-13", k:"Two Big Footers — Atsushi Kaga e Tarsila do Amaral|Almeida & Dale | Millan"},
  {d:"2026-10-12", k:"Estado de Transe — Dora Smék|Central Galeria"},
  {d:"2026-10-11", k:"vem, vira, vai, voo — Selva de Carvalho|Verve Galeria"},
  {d:"2026-10-10", k:"Longitudes|Galeria Marília Razuk"},
  {d:"2026-10-09", k:"Não há só uma maneira — Oriol Vilanova|Galeria Luisa Strina"},
  {d:"2026-10-08", k:"Toda minúcia — André Barion|Galeria Estação"},
  {d:"2026-10-07", k:"Abismos Urbanos e o Plano Celeste|Galeria Lume"},
  {d:"2026-10-06", k:"Lava-Olhos de Emergência — Lucas Simões|Casa Triângulo"},
  {d:"2026-10-05", k:"Quarto de máscaras — Maya Weishof|Almeida & Dale | Millan"},
  {d:"2026-10-04", k:"Ecos — Ricardo Ribeiro|Galeria Marcelo Guarnieri"},
  {d:"2026-10-03", k:"MUNDO CADUCO|GRUTA Espaço de Arte Contemporânea"},
  {d:"2026-10-02", k:"Passeio Noturno — André Crespo|A7MA Galeria"},
  {d:"2026-10-01", k:"nome ar — Jarbas Lopes|Galeria Luisa Strina"},
  {d:"2026-09-30", k:"ambiguidade construtiva e ativação do espaço|Galeria Raquel Arnaud"},
  {d:"2026-09-29", k:"Cavalinhas e Falésias|Galeria Marília Razuk"},
  {d:"2026-09-28", k:"Território de Disputa|Galeria Lume"},
  {d:"2026-09-27", k:"Esgarçar|AM Galeria"},
  {d:"2026-09-26", k:"Mulheres da Boca|MIS — Museu da Imagem e do Som"},
  {d:"2026-09-25", k:"Controle | Corrosão | Dispersão|Galeria Leme"},
  {d:"2026-09-24", k:"NO LIMITE: forma e transformação|Paço das Artes"},
  {d:"2026-09-23", k:"Por Elas, Com Elas: Do Moderno ao Contemporâneo|DAN Galeria"},
  {d:"2026-09-22", k:"Autobiografia de um Fio|Galeria Nara Roesler"},
  {d:"2026-09-18", k:"Rajada encarnada — coletiva|Casa de Cultura do Parque"},
  {d:"2026-09-15", k:"Uma Obra: Pintura sem fim|Pinacoteca de São Paulo"},
  {d:"2026-09-14", k:"confluências — Carolina Caycedo|MASP"},
  {d:"2026-09-11", k:"Assim Bordei Meus Sonhos: Margarida L. Kanciukaitis Pandolfo|Museu da Imigração"},
  {d:"2026-09-10", k:"Mitologias do Mistério — Gabriel Omep|Casa de Cultura do Parque"},
  {d:"2026-09-09", k:"O homem nu — Efrain Almeida|Fortes D'Aloia & Gabriel — Galpão"},
  {d:"2026-09-08", k:"Charline von Heyl — individual|Auroras"},
  {d:"2026-09-07", k:"Macunaíma é Duwid|Pinacoteca de São Paulo"},
  {d:"2026-09-06", k:"Matéria e Energia — Damián Ortega|MASP"},
  {d:"2026-09-05", k:"Quadros — Ubirajara Ribeiro|Gomide&Co"},
  {d:"2026-09-04", k:"Déboussolé est le mot exact — Jean Claracq|Mendes Wood DM"},
  {d:"2026-09-03", k:"No meio da pedra — André Vargas|Galeria Vermelho"},
  {d:"2026-09-02", k:"No corpo e na paisagem, o que resta é o pó — Henrique Detomi|Zipper Galeria"},
  {d:"2026-09-01", k:"Vonta de vi dada dada — Ernesto Neto (Barra Funda)|Fortes D'Aloia & Gabriel — Galpão"},
  {d:"2026-08-31", k:"Presença — Anna Maria Maiolino|Galeria Luisa Strina"},
  {d:"2026-08-30", k:"Vonta de vi dada dada — Ernesto Neto (Jardins)|Fortes D'Aloia & Gabriel — Galeria"},
  {d:"2026-08-29", k:"Imagens do Interior — Fabiana de Barros|Luciana Brito Galeria"},
  {d:"2026-08-28", k:"Smoke — Lucia Nogueira|Gomide&Co"},
  {d:"2026-08-27", k:"Abstenções (uma miragem, mas permanente) — Nino Kapanadze|Almeida & Dale | Millan"},
  {d:"2026-08-26", k:"Masao Yamamoto — individual|Galeria Marcelo Guarnieri"},
  /* O historico so registra o dia em que a tarefa diaria rodou. Nos dias em que
     ela nao rodou, o site escolheu sozinho e ninguem anotou — e a trava
     anti-repeticao fica cega justamente ali. Foi assim que "Flores e Vasos"
     apareceu de novo em 25/08: ela ja tinha sido o destaque em 21 e 22/08, dias
     sem registro, porque abria em 22 e o codigo antigo punha abertura na frente
     de tudo. As duas linhas abaixo sao a reposicao desse buraco.
     Uma entrada por mostra, nao por dia (E17): fica o primeiro dia em que saiu.
     Continuam sem registro 07, 08 e 09/08. Nao foram preenchidos de proposito:
     reconstruir o que o site mostrou ha tres semanas exigiria a base daquele
     dia, e chutar entrada de historico e inventar dado. O check.js agora avisa
     quando existe dia sem registro. */
  {d:"2026-08-25", k:"Cantaria — Daniel Jorge|Mendes Wood DM"},
  {d:"2026-08-21", k:"Flores e Vasos — coletiva|Luciana Brito Galeria"},
  {d:"2026-08-24", k:"Pequeno mapa do tempo — Paula Siebra|Mendes Wood DM — Casa Iramaia"},
  {d:"2026-08-20", k:"No encalço do líquen — Tania Ximena|Galatea"},
   {d:"2026-08-19", k:"Tudo que inventei aconteceu — Flávia Junqueira|Zipper Galeria"},
   {d:"2026-08-18", k:"Sem Palavras — Vânia Mignone|Casa Triângulo"},
  {d:"2026-08-17", k:"Playful, Stormy, Continuing — Ayako Rokkaku|Baró Galeria"},
  {d:"2026-08-16",k:"Arteônica da Paisagem — Aldir Mendes de Souza|Galeria Contempo"},
  { d: "2026-08-15", k: "É Tempo Ainda|Janaina Torres Galeria" },
  { d: "2026-08-14", k: "Mensageiro da Manhã — André Ricardo|Almeida & Dale | Millan" },
  { d: "2026-08-13", k: "Tudo que eu sei, eu aprendi à noite — Luísa Matsushita|Cultura Artística" },
  { d: "2026-08-12", k: "Céu de concreto — Luiz Carlos Paulino|Central Galeria" },
{d:"2026-08-11",k:"To Love — Claudia Andujar e George Love|Galeria Vermelho"},
{d:"2026-08-10",k:"Bauci: a cidade e os olhos — Érica Magalhães|Galeria Aura"},
{d:"2026-08-04",k:"O Lado Escuro da Lua — Alfredo Jaar|Galeria Luisa Strina"},
{d:"2026-08-05",k:"Ígneo Piaga — Thiago Martins de Melo|Almeida & Dale | Millan"},
{d:"2026-08-05",k:"ÇA — Rita Lessa|Almeida & Dale | Millan"},
{d:"2026-08-05",k:"Ojú-Inú — Ayrson Heráclito|Simões de Assis"},
{d:"2026-08-06",k:"Eclodir o Efêmero — Luisa Bresser|Espaço República"}
];

/* ================= CONTATO =================
Para onde vão os envios do botão "Divulgue sua vernissage".
wa: número com DDI e DDD, só dígitos (ex.: "5511999999999"). Deixe "" para esconder o botão de WhatsApp. */
const CONTATO = { wa:"", email:"vernissagessp@gmail.com" };

return { foco: FOCO, destaques: DESTAQUES, contato: CONTATO, atualizado: "31/12/2026", venues: VENUES, expos: EXPOS, editais: EDITAIS, imersivas: IMERSIVAS, bairros: BAIRRO_COUNTS, grupoBairro: GRUPO_BAIRRO };
})();
