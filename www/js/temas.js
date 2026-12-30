/* Temas, frases e pastas de artes */
'use strict';

/* ======================================================================
   8 TEMAS NATIVOS (GRADIENTES ATMOSFÉRICOS + PARTÍCULAS DEDICADAS)
   ====================================================================== */
var THEMES = {
  'black-clover': {
    id: 'black-clover', label: 'Black Clover',
    quotes: [
      { text: 'Supere os seus limites. Aqui e agora.', author: 'Yami Sukehiro' },
      { text: 'Não desistir é a minha magia!', author: 'Asta' },
      { text: 'Não existe vergonha em ser fraco. A vergonha é permanecer fraco.', author: 'Fuegoleon Vermillion' },
      { text: 'Mesmo sem talento, eu vou compensar com esforço absoluto.', author: 'Asta' },
      { text: 'Se você não queimar tudo o que tem, nunca vai chegar ao topo.', author: 'Mereoleona Vermillion' },
      { text: 'Enquanto eu estiver de pé, ainda não acabou.', author: 'Magna Swing' }
    ],
    accent: '#ef4444', rgb: '239, 68, 68', text: '#ffffff', particle: 'slashes',
    fallback: 'radial-gradient(circle at 68% 22%, rgba(239,68,68,0.34), transparent 54%), radial-gradient(circle at 22% 72%, rgba(88,28,135,0.28), transparent 55%), linear-gradient(160deg, #090507 0%, #1c060c 52%, #050508 100%)'
  },
  'bleach': {
    id: 'bleach', label: 'Bleach',
    quotes: [
      { text: 'Abandone o medo. Olhe para frente e avance.', author: 'Zangetsu' },
      { text: 'Se eu não empunhar a espada, não posso proteger ninguém.', author: 'Ichigo Kurosaki' },
      { text: 'A diferença entre o rei e o cavalo é o instinto de continuar avançando.', author: 'Hollow Ichigo' },
      { text: 'Um guerreiro não chora pelo peso — ele fica mais forte para carregá-lo.', author: 'Kenpachi Zaraki' },
      { text: 'Não existe nada mais afiado do que a determinação de quem não recua.', author: 'Byakuya Kuchiki' },
      { text: 'Caia quantas vezes for preciso, mas levante mais forte em todas elas.', author: 'Renji Abarai' }
    ],
    accent: '#f43f5e', rgb: '244, 63, 94', text: '#ffffff', particle: 'embers',
    fallback: 'radial-gradient(circle at 58% 20%, rgba(244,63,94,0.30), transparent 50%), radial-gradient(circle at 25% 65%, rgba(49,46,129,0.34), transparent 56%), linear-gradient(165deg, #060714 0%, #161029 52%, #050508 100%)'
  },
  'inazuma-eleven': {
    id: 'inazuma-eleven', label: 'Inazuma Eleven',
    quotes: [
      { text: 'Nunca desista até o apito final!', author: 'Endou Mamoru' },
      { text: 'O treino de hoje é o milagre de amanhã.', author: 'Endou Mamoru' },
      { text: 'Quanto mais difícil o desafio, mais forte a gente fica.', author: 'Gouenji Shuuya' },
      { text: 'Não olhe para o placar — olhe para o próximo passo.', author: 'Kidou Yuuto' },
      { text: 'A verdadeira força nasce quando você ultrapassa o cansaço.', author: 'Fubuki Shirou' },
      { text: 'Quem treina até o limite não conhece o impossível.', author: 'Endou Mamoru' }
    ],
    accent: '#38bdf8', rgb: '56, 189, 248', text: '#04121b', particle: 'bolts',
    fallback: 'radial-gradient(circle at 65% 22%, rgba(56,189,248,0.32), transparent 52%), radial-gradient(circle at 24% 68%, rgba(250,204,21,0.22), transparent 50%), linear-gradient(160deg, #050a14 0%, #0b1b30 52%, #050508 100%)'
  },
  'haikyuu': {
    id: 'haikyuu', label: 'Haikyuu!!',
    quotes: [
      { text: 'A vista do topo só existe para quem continua subindo.', author: 'Shoyo Hinata' },
      { text: 'Hoje você é o perdedor. E amanhã, o que vai ser?', author: 'Tobio Kageyama' },
      { text: 'O talento é algo que você faz florescer; o instinto é algo que você lapida.', author: 'Toru Oikawa' },
      { text: 'Não precisamos de memórias — precisamos do próximo ponto.', author: 'Shinsuke Kita' },
      { text: 'Se você acha que atingiu o limite, dê mais um salto.', author: 'Kotaro Bokuto' },
      { text: 'A constância diária vence qualquer explosão momentânea.', author: 'Shinsuke Kita' }
    ],
    accent: '#f97316', rgb: '249, 115, 22', text: '#1a0802', particle: 'feathers',
    fallback: 'radial-gradient(circle at 60% 22%, rgba(249,115,22,0.34), transparent 54%), radial-gradient(circle at 24% 72%, rgba(51,65,85,0.34), transparent 55%), linear-gradient(160deg, #100805 0%, #271207 52%, #050508 100%)'
  },
  'hunter-x-hunter': {
    id: 'hunter-x-hunter', label: 'Hunter x Hunter',
    quotes: [
      { text: 'O potencial humano para evoluir não tem limites.', author: 'Isaac Netero' },
      { text: 'Se quiser ficar forte de verdade, nunca pare de treinar o básico.', author: 'Biscuit Krueger' },
      { text: 'Não importa o quão alto seja o muro, eu vou atravessá-lo.', author: 'Gon Freecss' },
      { text: 'Quando o corpo pede para parar, é a mente que decide continuar.', author: 'Killua Zoldyck' },
      { text: 'A gratidão pelo treino transforma dor em poder.', author: 'Isaac Netero' },
      { text: 'Cada repetição bem feita constrói uma armadura invisível.', author: 'Wing' }
    ],
    accent: '#10b981', rgb: '16, 185, 129', text: '#031d13', particle: 'aura',
    fallback: 'radial-gradient(circle at 55% 22%, rgba(16,185,129,0.34), transparent 54%), radial-gradient(circle at 22% 72%, rgba(13,148,136,0.28), transparent 54%), linear-gradient(160deg, #04100b 0%, #08291d 52%, #050508 100%)'
  },
  'kaze-ga': {
    id: 'kaze-ga', label: 'Kaze ga',
    quotes: [
      { text: 'Você gosta de correr?', author: 'Haiji Kiyose' },
      { text: 'Correr não é sobre ser rápido — é sobre ser forte.', author: 'Haiji Kiyose' },
      { text: 'Não pense no que falta. Apenas coloque um pé na frente do outro.', author: 'Kakeru Kurahara' },
      { text: 'O vento fica mais forte justamente para quem está subindo.', author: 'Haiji Kiyose' },
      { text: 'O ritmo constante vence a pressa em qualquer distância.', author: 'Kakeru Kurahara' },
      { text: 'Quando a respiração acerta, o corpo encontra um novo fôlego.', author: 'Musa Kamala' }
    ],
    accent: '#38bdf8', rgb: '56, 189, 248', text: '#04121b', particle: 'wind',
    fallback: 'radial-gradient(circle at 52% 20%, rgba(56,189,248,0.34), transparent 54%), radial-gradient(circle at 80% 70%, rgba(14,165,233,0.20), transparent 50%), linear-gradient(165deg, #040d16 0%, #0b2438 52%, #050508 100%)'
  },
  'mob-psycho': {
    id: 'mob-psycho', label: 'Mob Psycho 100',
    quotes: [
      { text: 'Se quiser mudar, comece mexendo o próprio corpo.', author: 'Shigeo Kageyama' },
      { text: 'Não importa quão devagar você vá — continuar correndo já é vitória!', author: 'Musashi Goda' },
      { text: 'Fight! On! Dê mais um passo além do que você achou possível!', author: 'Clube de Melhoria Corporal' },
      { text: 'Você é o protagonista da sua própria evolução.', author: 'Arataka Reigen' },
      { text: 'Músculos não mentem: cada gota de suor fica com você.', author: 'Musashi Goda' },
      { text: 'O verdadeiro poder vem do esforço que ninguém vê.', author: 'Shigeo Kageyama' }
    ],
    accent: '#a855f7', rgb: '168, 85, 247', text: '#ffffff', particle: 'bolts',
    fallback: 'radial-gradient(circle at 50% 22%, rgba(168,85,247,0.38), transparent 54%), radial-gradient(circle at 25% 70%, rgba(217,70,239,0.22), transparent 52%), linear-gradient(160deg, #0b0514 0%, #220b38 52%, #050508 100%)'
  },
  'botafogo': {
    id: 'botafogo', label: 'Botafogo',
    quotes: [
      { text: 'A Estrela Solitária nunca se apaga.', author: 'Botafogo' },
      { text: 'Não se compara.', author: 'Torcida Alvinegra' },
      { text: 'É tempo de Botafogo.', author: 'Estrela Solitária' },
      { text: 'Quem carrega a estrela no peito nunca abaixa a cabeça.', author: 'Nilton Santos' },
      { text: 'Tradição se constrói todos os dias, passo a passo.', author: 'Garrincha' },
      { text: 'Glorioso é quem não desiste quando tudo parece difícil.', author: 'Estrela Solitária' }
    ],
    accent: '#e4e4e7', rgb: '228, 228, 231', text: '#09090b', particle: 'stars',
    fallback: 'radial-gradient(circle at 50% 20%, rgba(255,255,255,0.18), transparent 52%), linear-gradient(180deg, #16161b 0%, #050508 100%)'
  },
  'corinthians': {
    id: 'corinthians', label: 'Corinthians',
    quotes: [
      { text: 'Vai, Corinthians! Até o último segundo.', author: 'Fiel Torcida' },
      { text: 'Aqui é raça, suor e entrega do começo ao fim.', author: 'Bando de Loucos' },
      { text: 'Não para de lutar quem veste o manto alvinegro.', author: 'Corinthians' },
      { text: 'Na dificuldade é que a Fiel cresce ainda mais.', author: 'Neo Química Arena' },
      { text: 'Disciplina todo dia, raça em cada série.', author: 'Timão' },
      { text: 'Nunca foi fácil, sempre foi na vontade.', author: 'Corinthians' }
    ],
    accent: '#f4f4f5', rgb: '244, 244, 245', text: '#09090b', particle: 'embers',
    fallback: 'radial-gradient(circle at 50% 18%, rgba(220,38,38,0.22), transparent 48%), linear-gradient(180deg, #18181b 0%, #050507 100%)'
  },
  'fortaleza': {
    id: 'fortaleza', label: 'Fortaleza',
    quotes: [
      { text: 'Leão do Pici não recua diante de nenhum desafio.', author: 'Fortaleza EC' },
      { text: 'Tricolor de Aço: força, constância e evolução.', author: 'Nação Tricolor' },
      { text: 'Castelão pulsando, foco total na próxima meta.', author: 'Leão do Pici' },
      { text: 'Quem treina como leão colhe resultados gigantes.', author: 'Fortaleza EC' },
      { text: 'Azul, vermelho e branco — raça até o apito final.', author: 'Tricolor de Aço' },
      { text: 'Cada treino é mais um passo rumo ao topo.', author: 'Leão do Pici' }
    ],
    accent: '#3b82f6', rgb: '59, 130, 246', text: '#ffffff', particle: 'sparks',
    fallback: 'radial-gradient(circle at 30% 18%, rgba(37,99,235,0.34), transparent 50%), radial-gradient(circle at 75% 24%, rgba(220,38,38,0.26), transparent 48%), linear-gradient(180deg, #0b132b 0%, #05060c 100%)'
  },
  'solo-leveling': {
    id: 'solo-leveling', label: 'Solo Leveling',
    quotes: [
      { text: 'Erga-se.', author: 'Sung Jin-Woo' },
      { text: 'Se você não treinar todos os dias, será devorado.', author: 'Sung Jin-Woo' },
      { text: 'Eu não preciso de ninguém para ficar mais forte.', author: 'Sung Jin-Woo' },
      { text: 'O sistema só recompensa quem cumpre a missão diária.', author: 'Sung Jin-Woo' },
      { text: 'Quando o limite chegar, quebre-o e suba de nível.', author: 'Sung Jin-Woo' },
      { text: 'A diferença entre caça e caçador é a disciplina.', author: 'Sung Jin-Woo' }
    ],
    accent: '#a855f7', rgb: '168, 85, 247', text: '#ffffff', particle: 'aura',
    fallback: 'radial-gradient(circle at 60% 20%, rgba(168,85,247,0.34), transparent 55%), linear-gradient(160deg, #070412 0%, #1a0b2e 55%, #050508 100%)'
  },
  'mashle': {
    id: 'mashle', label: 'Mashle',
    quotes: [
      { text: 'Quando a magia falha, os músculos resolvem.', author: 'Mash Burnedead' },
      { text: 'Treinar todo dia é o único feitiço que eu preciso.', author: 'Mash Burnedead' },
      { text: 'Não importa o obstáculo, eu passo por cima.', author: 'Mash Burnedead' },
      { text: 'Força bruta construída com paciência vence qualquer truque.', author: 'Mash Burnedead' },
      { text: 'Levanta o peso primeiro, conversa depois.', author: 'Mash Burnedead' },
      { text: 'Se a porta não abrir, é só treinar até derrubar.', author: 'Mash Burnedead' }
    ],
    accent: '#facc15', rgb: '250, 204, 21', text: '#09090b', particle: 'bolts',
    fallback: 'radial-gradient(circle at 60% 20%, rgba(250,204,21,0.28), transparent 55%), linear-gradient(160deg, #121006 0%, #241e09 55%, #050508 100%)'
  },
  'blue-lock': {
    id: 'blue-lock', label: 'Blue Lock',
    quotes: [
      { text: 'Seja o egoísta número um do mundo.', author: 'Jinpachi Ego' },
      { text: 'Destrua quem você era ontem para evoluir hoje.', author: 'Yoichi Isagi' },
      { text: 'Só quem tem fome de vencer chega ao topo.', author: 'Rin Itoshi' },
      { text: 'Sem pressão não existe evolução real.', author: 'Jinpachi Ego' },
      { text: 'Eu não treino para participar — treino para dominar.', author: 'Shoei Barou' },
      { text: 'A cada série, reescreva o seu próprio limite.', author: 'Yoichi Isagi' }
    ],
    accent: '#38bdf8', rgb: '56, 189, 248', text: '#04121b', particle: 'bolts',
    fallback: 'radial-gradient(circle at 60% 20%, rgba(56,189,248,0.32), transparent 55%), linear-gradient(160deg, #040b16 0%, #091e36 55%, #050508 100%)'
  },
  'jujutsu': {
    id: 'jujutsu', label: 'Jujutsu Kaisen',
    quotes: [
      { text: 'Entre o céu e a terra, eu sou o mais honrado.', author: 'Satoru Gojo' },
      { text: 'Eu vou vencer.', author: 'Satoru Gojo' },
      { text: 'Não recue quando a pressão aumentar.', author: 'Yuji Itadori' },
      { text: 'Expanda seu domínio até não sobrar dúvida.', author: 'Satoru Gojo' },
      { text: 'Força sem técnica é desperdício — domine os dois.', author: 'Aoi Todo' },
      { text: 'Fique orgulhoso, você é forte.', author: 'Ryomen Sukuna' }
    ],
    accent: '#818cf8', rgb: '129, 140, 248', text: '#ffffff', particle: 'aura',
    fallback: 'radial-gradient(circle at 60% 20%, rgba(129,140,248,0.34), transparent 55%), linear-gradient(160deg, #080616 0%, #171236 55%, #050508 100%)'
  },
  'vagabond': {
    id: 'vagabond', label: 'Vagabond',
    quotes: [
      { text: 'Invencível é apenas uma palavra — a busca nunca termina.', author: 'Miyamoto Musashi' },
      { text: 'A verdadeira força nasce da calma e da disciplina.', author: 'Takuan Soho' },
      { text: 'Cada repetição molda o espírito tanto quanto o corpo.', author: 'Miyamoto Musashi' },
      { text: 'Não lute contra o cansaço — atravesse-o em silêncio.', author: 'Miyamoto Musashi' },
      { text: 'Quem domina a si mesmo não teme nenhum peso.', author: 'Sasaki Kojiro' },
      { text: 'A perfeição está no passo que você dá hoje.', author: 'Miyamoto Musashi' }
    ],
    accent: '#f59e0b', rgb: '245, 158, 11', text: '#09090b', particle: 'embers',
    fallback: 'radial-gradient(circle at 60% 20%, rgba(245,158,11,0.28), transparent 55%), linear-gradient(160deg, #120b04 0%, #241608 55%, #050508 100%)'
  },
  'aot': {
    id: 'aot', label: 'Attack on Titan',
    quotes: [
      { text: 'Se você não lutar, não pode vencer.', author: 'Eren Yeager' },
      { text: 'Faça a escolha da qual menos vai se arrepender.', author: 'Levi Ackerman' },
      { text: 'Entregue seu coração.', author: 'Erwin Smith' },
      { text: 'Avance — mesmo quando tudo parecer pesado demais.', author: 'Erwin Smith' },
      { text: 'Disciplina é o que mantém você de pé no caos.', author: 'Levi Ackerman' },
      { text: 'Continue seguindo em frente até concluir.', author: 'Eren Yeager' }
    ],
    accent: '#10b981', rgb: '16, 185, 129', text: '#031d13', particle: 'embers',
    fallback: 'radial-gradient(circle at 60% 20%, rgba(16,185,129,0.28), transparent 55%), linear-gradient(160deg, #05100b 0%, #0d2419 55%, #050508 100%)'
  },
  'tensura': {
    id: 'tensura', label: 'Tensura',
    quotes: [
      { text: 'Evolução constante transforma o impossível em rotina.', author: 'Rimuru Tempest' },
      { text: 'Não subestime quem constrói poder passo a passo.', author: 'Rimuru Tempest' },
      { text: 'Cada batalha vencida libera uma nova habilidade.', author: 'Rimuru Tempest' },
      { text: 'Estratégia e consistência sempre superam o acaso.', author: 'Rafael' },
      { text: 'Quem protege o próprio objetivo nunca recua.', author: 'Benimaru' },
      { text: 'A força real é silenciosa até a hora de agir.', author: 'Diablo' }
    ],
    accent: '#38bdf8', rgb: '56, 189, 248', text: '#04121b', particle: 'aura',
    fallback: 'radial-gradient(circle at 60% 20%, rgba(56,189,248,0.32), transparent 55%), linear-gradient(160deg, #040d16 0%, #0b2438 55%, #050508 100%)'
  },
  'fate': {
    id: 'fate', label: 'Fate',
    quotes: [
      { text: 'O caminho do herói é forjado na disciplina diária.', author: 'Archer' },
      { text: 'Mostre do que você é feito, mestiço.', author: 'Gilgamesh' },
      { text: 'Eu sou o osso da minha espada — aço é meu corpo.', author: 'Shirou Emiya' },
      { text: 'Um rei não duvida do próprio passo.', author: 'Iskandar' },
      { text: 'A honra está em dar tudo até a última série.', author: 'Saber' },
      { text: 'Não aceite menos do que a sua melhor versão.', author: 'Gilgamesh' }
    ],
    accent: '#eab308', rgb: '234, 179, 8', text: '#09090b', particle: 'embers',
    fallback: 'radial-gradient(circle at 60% 20%, rgba(234,179,8,0.30), transparent 55%), linear-gradient(160deg, #140f04 0%, #291e07 55%, #050508 100%)'
  },
  'hero-x': {
    id: 'hero-x', label: 'To Be Hero X',
    quotes: [
      { text: 'O topo pertence a quem nunca para de subir.', author: 'Hero X' },
      { text: 'Confiança se conquista com resultado.', author: 'Hero X' },
      { text: 'Ninguém segura quem domina a própria mente.', author: 'Hero X' },
      { text: 'Ranking se ganha no esforço que ninguém vê.', author: 'Hero X' },
      { text: 'Entre em cena e prove por que você é o número um.', author: 'Hero X' },
      { text: 'Cada treino é um voto na sua melhor versão.', author: 'Hero X' }
    ],
    accent: '#f4f4f5', rgb: '244, 244, 245', text: '#09090b', particle: 'stars',
    fallback: 'radial-gradient(circle at 60% 20%, rgba(244,244,245,0.22), transparent 55%), linear-gradient(160deg, #111116 0%, #1c1c24 55%, #050508 100%)'
  },
  'made-in-abyss': {
    id: 'made-in-abyss', label: 'Made in Abyss',
    quotes: [
      { text: 'Quanto mais fundo você vai, mais forte precisa ser.', author: 'Ozen' },
      { text: 'O valor está em continuar descendo sem temer o peso.', author: 'Bondrewd' },
      { text: 'Apenas os perseverantes conquistam o Apito Branco.', author: 'Ozen' },
      { text: 'Resista à maldição do cansaço e continue.', author: 'Reg' },
      { text: 'Cada camada vencida exige mais coragem que a anterior.', author: 'Riko' },
      { text: 'O progresso real exige sacrifício e constância.', author: 'Bondrewd' }
    ],
    accent: '#fef08a', rgb: '254, 240, 138', text: '#09090b', particle: 'aura',
    fallback: 'radial-gradient(circle at 60% 20%, rgba(254,240,138,0.24), transparent 55%), linear-gradient(160deg, #0b0e12 0%, #182026 55%, #050508 100%)'
  },
  'magi': {
    id: 'magi', label: 'Magi',
    quotes: [
      { text: 'Conquiste sua própria masmorra todos os dias.', author: 'Sinbad' },
      { text: 'Um rei não espera o destino — ele o constrói.', author: 'Sinbad' },
      { text: 'Força verdadeira é levantar mesmo depois de cair.', author: 'Alibaba' },
      { text: 'A coragem de começar já te coloca na frente.', author: 'Aladdin' },
      { text: 'Transforme esforço em poder sob seu comando.', author: 'Sinbad' },
      { text: 'Quem tem determinação move os próprios mares.', author: 'Sinbad' }
    ],
    accent: '#0ea5e9', rgb: '14, 165, 233', text: '#ffffff', particle: 'wind',
    fallback: 'radial-gradient(circle at 60% 20%, rgba(14,165,233,0.32), transparent 55%), linear-gradient(160deg, #040d18 0%, #09223a 55%, #050508 100%)'
  },
  'kuroko': {
    id: 'kuroko', label: 'Kuroko no Basket',
    quotes: [
      { text: 'Minhas ordens são absolutas. Entre na Zona.', author: 'Seijuro Akashi' },
      { text: 'O único que pode me vencer sou eu mesmo.', author: 'Daiki Aomine' },
      { text: 'Eu nunca falho quando o preparo é absoluto.', author: 'Shintaro Midorima' },
      { text: 'Treine até o impossível virar instinto.', author: 'Taiga Kagami' },
      { text: 'Faça tudo o que está ao seu alcance antes de cobrar o resultado.', author: 'Shintaro Midorima' },
      { text: 'Quando a Zona abre, só existe você e o próximo alvo.', author: 'Daiki Aomine' }
    ],
    accent: '#f43f5e', rgb: '244, 63, 94', text: '#ffffff', particle: 'bolts',
    fallback: 'radial-gradient(circle at 60% 20%, rgba(244,63,94,0.32), transparent 55%), linear-gradient(160deg, #14050a 0%, #2a0a16 55%, #050508 100%)'
  },
  'got': {
    id: 'got', label: 'Game of Thrones',
    quotes: [
      { text: 'O que dizemos ao deus da morte? Hoje não.', author: 'Syrio Forel' },
      { text: 'O inverno está chegando — prepare-se agora.', author: 'Eddard Stark' },
      { text: 'O caos não é um abismo. O caos é uma escada.', author: 'Petyr Baelish' },
      { text: 'Nunca esqueça o que você é. Use isso como armadura.', author: 'Tyrion Lannister' },
      { text: 'Um leão não se preocupa com a opinião das ovelhas.', author: 'Tywin Lannister' },
      { text: 'Quando a neve cai e o vento sopra, a alcateia sobrevive.', author: 'Sansa Stark' }
    ],
    accent: '#f59e0b', rgb: '245, 158, 11', text: '#09090b', particle: 'embers',
    fallback: 'radial-gradient(circle at 60% 20%, rgba(245,158,11,0.28), transparent 55%), linear-gradient(160deg, #100b06 0%, #21160a 55%, #050508 100%)'
  },
  'breaking-bad': {
    id: 'breaking-bad', label: 'Breaking Bad',
    quotes: [
      { text: 'Eu não estou em perigo. Eu sou o perigo.', author: 'Walter White' },
      { text: 'Eu sou aquele que bate na porta.', author: 'Heisenberg' },
      { text: 'Diga o meu nome.', author: 'Heisenberg' },
      { text: 'Sem meias medidas.', author: 'Mike Ehrmantraut' },
      { text: 'Fique no meu território.', author: 'Walter White' },
      { text: 'Precisão e disciplina transformam o comum em império.', author: 'Gustavo Fring' }
    ],
    accent: '#22c55e', rgb: '34, 197, 94', text: '#052e16', particle: 'aura',
    fallback: 'radial-gradient(circle at 60% 20%, rgba(34,197,94,0.28), transparent 55%), linear-gradient(160deg, #051209 0%, #0b2613 55%, #050508 100%)'
  },
  'lol': {
    id: 'lol', label: 'League of Legends',
    quotes: [
      { text: 'A lâmina invisível é a mais mortífera.', author: 'Zed' },
      { text: 'A morte é como o vento — está sempre ao meu lado.', author: 'Yasuo' },
      { text: 'Depois de cada queda, eu me levanto mais forte.', author: 'Pantheon' },
      { text: 'O poder não é dado — é conquistado no limite.', author: 'Darius' },
      { text: 'Domine a si mesmo e você dominará o inimigo.', author: 'Lee Sin' },
      { text: 'A dor é temporária; a vitória é eterna.', author: 'Aatrox' }
    ],
    accent: '#38bdf8', rgb: '56, 189, 248', text: '#04121b', particle: 'bolts',
    fallback: 'radial-gradient(circle at 60% 20%, rgba(56,189,248,0.30), transparent 55%), linear-gradient(160deg, #040c16 0%, #0a2036 55%, #050508 100%)'
  },
  'valorant': {
    id: 'valorant', label: 'Valorant',
    quotes: [
      { text: 'Foco absoluto. Um tiro, um resultado.', author: 'Chamber' },
      { text: 'Eles vão achar que estamos brincando — até o placar fechar.', author: 'Jett' },
      { text: 'A caçada começou.', author: 'Reyna' },
      { text: 'Sem medo, sem hesitação. Avance.', author: 'Phoenix' },
      { text: 'Precisão vence força bruta quando a mente está fria.', author: 'Viper' },
      { text: 'Entre no round como se fosse o último.', author: 'Omen' }
    ],
    accent: '#ff4655', rgb: '255, 70, 85', text: '#ffffff', particle: 'slashes',
    fallback: 'radial-gradient(circle at 60% 20%, rgba(255,70,85,0.32), transparent 55%), linear-gradient(160deg, #160508 0%, #2c0a12 55%, #050508 100%)'
  },
  'elden-ring': {
    id: 'elden-ring', label: 'Elden Ring',
    quotes: [
      { text: 'Levante-se, Maculado. A graça ainda o chama.', author: 'Narrador' },
      { text: 'Coloque suas ambições tolas para descansar — ou supere todas.', author: 'Margit' },
      { text: 'Eu sou Malenia, a Lâmina de Miquella. E nunca conheci a derrota.', author: 'Malenia' },
      { text: 'A verdadeira força é digna de uma coroa.', author: 'Godfrey' },
      { text: 'Cada tentativa te deixa mais perto de derrubar o impossível.', author: 'Maculado' },
      { text: 'Forje sua vontade no fogo até se tornar Lorde Prístino.', author: 'Mesa-Redonda' }
    ],
    accent: '#eab308', rgb: '234, 179, 8', text: '#09090b', particle: 'embers',
    fallback: 'radial-gradient(circle at 60% 20%, rgba(234,179,8,0.30), transparent 55%), linear-gradient(160deg, #141005 0%, #291f09 55%, #050508 100%)'
  },
  'tower-of-god': {
    id: 'tower-of-god', label: 'Tower of God',
    quotes: [
      { text: 'O que você deseja está no topo da Torre. Continue subindo.', author: 'Headon' },
      { text: 'Cada degrau vencido te aproxima das estrelas.', author: 'Vigésimo Quinto Baam' },
      { text: 'Não pare no meio do andar — suba até dominar a Torre.', author: 'Khun Aguero' }
    ],
    accent: '#38bdf8', rgb: '56, 189, 248', text: '#04121b', particle: 'aura',
    fallback: 'radial-gradient(circle at 60% 20%, rgba(56,189,248,0.32), transparent 55%), linear-gradient(160deg, #040c18 0%, #0a223d 55%, #050508 100%)'
  },
  'yowamushi-pedal': {
    id: 'yowamushi-pedal', label: 'Yowamushi Pedal',
    quotes: [
      { text: 'Aumente a cadência — gire os pedais sem olhar para trás!', author: 'Sakamichi Onoda' },
      { text: 'Na subida mais dura é onde os verdadeiros escaladores aparecem.', author: 'Yusuke Makishima' },
      { text: 'Mantenha o giro alto e quebre o vento.', author: 'Shunsuke Imaizumi' }
    ],
    accent: '#facc15', rgb: '250, 204, 21', text: '#09090b', particle: 'wind',
    fallback: 'radial-gradient(circle at 60% 20%, rgba(250,204,21,0.30), transparent 55%), linear-gradient(160deg, #141104 0%, #2a2308 55%, #050508 100%)'
  },
  'cardio-kuroko': {
    id: 'cardio-kuroko', label: 'Kuroko · Resistência',
    quotes: [
      { text: 'Ritmo constante e fôlego infinito decidem o último quarto.', author: 'Tetsuya Kuroko' },
      { text: 'Entre na Zona e mantenha a cadência sem perder o controle.', author: 'Seijuro Akashi' },
      { text: 'Quem tem mais resistência domina até o apito final.', author: 'Taiga Kagami' }
    ],
    accent: '#f43f5e', rgb: '244, 63, 94', text: '#ffffff', particle: 'wind',
    fallback: 'radial-gradient(circle at 60% 20%, rgba(244,63,94,0.32), transparent 55%), linear-gradient(160deg, #14050a 0%, #2a0a16 55%, #050508 100%)'
  },
  'cardio-ippo': {
    id: 'cardio-ippo', label: 'Hajime no Ippo',
    quotes: [
      { text: 'O que significa ser forte? Descubra a cada round na corda.', author: 'Ippo Makunouchi' },
      { text: 'Pés leves, ritmo firme — o boxe nasce no trabalho de pernas!', author: 'Treinador Kamogawa' },
      { text: 'Não deixe a corda parar antes do gongo tocar.', author: 'Mamoru Takamura' }
    ],
    accent: '#ef4444', rgb: '239, 68, 68', text: '#ffffff', particle: 'slashes',
    fallback: 'radial-gradient(circle at 60% 20%, rgba(239,68,68,0.34), transparent 55%), linear-gradient(160deg, #160507 0%, #2c0a0e 55%, #050508 100%)'
  }
};

var DAY_THEME_IDS = [
  'black-clover', 'bleach', 'inazuma-eleven', 'haikyuu', 'hunter-x-hunter',
  'solo-leveling', 'mashle', 'blue-lock', 'jujutsu', 'vagabond',
  'aot', 'tensura', 'fate', 'hero-x', 'made-in-abyss', 'magi', 'kuroko',
  'got', 'breaking-bad', 'lol', 'valorant', 'elden-ring'
];

// Mapeia nomes de pastas em www/artes/ para os IDs de temas do app
var FOLDER_TO_THEME = {
  'black-clover': 'black-clover',
  'bleach': 'bleach',
  'inazuma': 'inazuma-eleven',
  'inazuma-eleven': 'inazuma-eleven',
  'haikyuu': 'haikyuu',
  'hxh': 'hunter-x-hunter',
  'hunter-x-hunter': 'hunter-x-hunter',
  'kaze-ga': 'kaze-ga',
  'mob-psycho': 'mob-psycho',
  'botafogo': 'botafogo',
  'corinthians': 'corinthians',
  'fortaleza': 'fortaleza',
  'solo-leveling': 'solo-leveling',
  'mashle': 'mashle',
  'blue-lock': 'blue-lock',
  'jujutsu': 'jujutsu',
  'vagabond': 'vagabond',
  'aot': 'aot',
  'tensura': 'tensura',
  'fate': 'fate',
  'hero-x': 'hero-x',
  'made-in-abyss': 'made-in-abyss',
  'magi': 'magi',
  'kuroko': 'kuroko',
  'got': 'got',
  'breaking-bad': 'breaking-bad',
  'lol': 'lol',
  'valorant': 'valorant',
  'elden-ring': 'elden-ring',
  'tower-of-god': 'tower-of-god',
  'yowamushi-pedal': 'yowamushi-pedal',
  'cardio-ippo': 'cardio-ippo'
};

var themeGalleries = {};
Object.keys(THEMES).forEach(function (k) { themeGalleries[k] = []; });
