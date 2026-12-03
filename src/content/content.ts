/**
 * CONTEÚDO EDITÁVEL — todos os textos do site vivem aqui.
 * Os textos são provisórios (ver brief). Edite livremente; a estrutura visual não depende do tamanho exato.
 *
 * REGRA: não inventar clientes, depoimentos, resultados, telefones ou e-mails.
 * Campos de contato e marcas ficam vazios até serem fornecidos e autorizados.
 */

export type NeedId =
  | 'video'
  | 'divulgar'
  | 'campanha'
  | 'transformar'
  | 'personagem'
  | 'atendimento'
  | 'interativo'
  | 'ideia'

export const identity = {
  name: 'Rodrigo Freitas',
  role: 'Direção Criativa & Inteligência Artificial',
  tagline: 'Ideias em movimento.',
  internal: 'Alquimia do Movimento',
  motto: ['Ordem', 'Caos', 'Criação'],
  closing: ['A forma muda.', 'A essência permanece.'],
}

/**
 * CANAIS DE CONTATO — preencha quando os dados estiverem autorizados.
 * Enquanto estiverem vazios, o contato funciona em MODO DEMONSTRATIVO (gera e copia o briefing).
 * whatsapp: apenas dígitos com DDI, ex.: '5511999999999'
 */
export const contact: {
  email: string | null
  whatsapp: string | null
  instagram: string | null
  linkedin: string | null
} = {
  email: null,
  whatsapp: null,
  instagram: null,
  linkedin: null,
}

export const nav = [
  { id: 'inicio', label: 'Início', target: 'cena-inicio' },
  { id: 'solucoes', label: 'Soluções', target: 'solucoes' },
  { id: 'portfolio', label: 'Portfólio', target: 'cena-exp01' },
  { id: 'trajetoria', label: 'Trajetória', target: 'cena-trajetoria' },
  { id: 'contato', label: 'Contato', target: 'contato' },
] as const

export const hero = {
  kicker: 'Ato I — O conflito',
  line1: 'Nunca foi tão fácil criar.',
  line2a: 'Nunca foi tão difícil ser',
  line2b: 'diferente.',
  ghost: 'CONTEÚDO IGUAL',
  offer: 'Vídeos, campanhas, personagens, atendimento e experiências interativas — direção criativa e IA para empresas de qualquer tamanho.',
  ctaPortfolio: 'Ver as possibilidades',
  ctaContact: 'Iniciar um movimento',
  scrollCue: 'Role para atravessar',
}

/** TELA DE ABERTURA — prepara o visitante e oferece dois modos de navegação */
export const intro = {
  kicker: 'Antes de começar',
  title: 'Uma experiência para atravessar.',
  sub: 'Cada tela nasce da anterior. Você pode assistir à jornada — ela avança sozinha, com pausas para leitura — ou explorar no seu próprio ritmo.',
  guided: { label: 'Assistir à jornada', hint: 'Cerca de 2 minutos. Pause, avance ou saia quando quiser.' },
  manual: { label: 'Explorar no meu ritmo', hint: 'Role a página ou use o menu para ir direto a uma solução.' },
  keys: ['Rolar ou setas ↑↓', 'Menu “Soluções”', 'Som opcional no topo'],
  keysTouch: ['Deslize a tela', 'Menu ☰ para ir direto', 'Som opcional no topo'],
}

/** textos do modo guiado */
export const tourCopy = {
  pause: 'Pausar',
  resume: 'Continuar',
  next: 'Próxima',
  exit: 'Sair',
  start: 'Jornada guiada',
  interrupted: 'Você assumiu o controle.',
}

export const act2 = {
  kicker: 'Ato II — A engenharia do invisível',
  intro: 'Durante mais de duas décadas, aprendi como a comunicação funciona.',
  beats: [
    { id: 'olhar', index: '01', label: 'Olhar', text: 'Como uma imagem conduz o olhar.', note: 'Composição em proporção áurea · φ = 1,618' },
    { id: 'ritmo', index: '02', label: 'Ritmo', text: 'Como o ritmo altera uma percepção.', note: 'Mesmos 13 cortes · intervalos de Fibonacci' },
    { id: 'sentimento', index: '03', label: 'Sentimento', text: 'Como uma história transforma informação em sentimento.', note: 'Mesmos dados · luz, contexto e matéria' },
  ],
}

export const act3 = {
  kicker: 'Ato III — A ruptura',
  rules: 'Aprendi as regras.',
  obstacle: 'Mas conhecer as regras também significa reconhecer o momento em que elas se tornam obstáculos.',
  order: 'A técnica organiza.',
  rupture: 'A ruptura revela.',
  ai1: 'A inteligência artificial não é o destino dessa jornada.',
  ai2: 'É uma força capaz de mudar sua direção.',
}

export const fictionalBrand = {
  name: 'MARÉ',
  full: 'Maré — Torrefação & Café',
  note: 'Marca fictícia criada para demonstração. Não é cliente.',
  claim: 'Café de onda lenta.',
}

export type Experience = {
  id: string
  sceneId: string
  number: string
  title: string
  discipline: string
  headline: string
  body: string
  applications: string[]
  nature: string
  need: NeedId
  cta: string
  solutionSummary: string
}

export const experiences: Experience[] = [
  {
    id: 'exp01',
    sceneId: 'exp01',
    number: '01',
    title: 'Transformar a realidade',
    discipline: 'Produção audiovisual híbrida',
    headline: 'Nem toda grande produção precisa de uma grande estrutura.',
    body: 'Captação real, direção cinematográfica e inteligência artificial trabalhando juntas para expandir as possibilidades da produção audiovisual.',
    applications: ['Publicidade', 'Vídeos institucionais', 'Apresentações empresariais', 'Lançamentos', 'Campanhas', 'Redes sociais', 'Cenários virtuais', 'Filmes de produto'],
    nature: 'Demonstração autoral · captação ilustrativa provisória',
    need: 'video',
    cta: 'Quero uma produção assim',
    solutionSummary: 'Filmes e vídeos com captação real + cenários e efeitos criados com IA.',
  },
  {
    id: 'exp02',
    sceneId: 'exp02',
    number: '02',
    title: 'Transformar espaços',
    discipline: 'Motion graphics & efeitos visuais',
    headline: 'O extraordinário pode começar na fachada da sua empresa.',
    body: 'Transforme espaços, produtos e imagens que você já possui em novas possibilidades de comunicação.',
    applications: ['Comércios locais', 'Restaurantes', 'Lojas', 'Redes de varejo', 'Campanhas', 'Lançamentos', 'Produtos', 'Fake Out of Home', 'Redes sociais'],
    nature: 'Demonstração autoral · marca fictícia MARÉ',
    need: 'divulgar',
    cta: 'Quero transformar meu espaço',
    solutionSummary: 'Intervenções 3D e motion em fachadas, produtos e ambientes reais (FOOH).',
  },
  {
    id: 'exp03',
    sceneId: 'exp03',
    number: '03',
    title: 'Dar vida a uma identidade',
    discipline: 'Personagens, mascotes & universos de marca',
    headline: 'Algumas marcas são reconhecidas. Outras são lembradas.',
    body: 'Personagens próprios podem transformar uma identidade em algo capaz de contar histórias, estabelecer relações e ganhar novas formas de expressão.',
    applications: ['Mascotes comerciais', 'Personagens publicitários', 'Identidades de marca', 'Personagens virtuais', 'Conteúdo educativo', 'Campanhas', 'Animação', 'Universos narrativos'],
    nature: 'Personagem autoral · “Grão”, mascote da marca fictícia MARÉ',
    need: 'personagem',
    cta: 'Quero um personagem',
    solutionSummary: 'Mascotes e personagens com personalidade, prontos para filmes, redes e games.',
  },
  {
    id: 'exp04',
    sceneId: 'exp04',
    number: '04',
    title: 'Comunicação na velocidade das ideias',
    discipline: 'Edição audiovisual & sistemas de conteúdo',
    headline: 'Produzir mais não deveria significar comunicar pior.',
    body: 'Direção criativa, edição e inteligência artificial integradas para transformar ideias em conteúdos com agilidade, consistência e identidade.',
    applications: ['Edição de vídeos', 'Conteúdo recorrente', 'Redes sociais', 'Campanhas digitais', 'Vídeos institucionais', 'Adaptação de formatos', 'Sistemas editoriais', 'Produção em escala'],
    nature: 'Demonstração autoral · peças da marca fictícia MARÉ',
    need: 'campanha',
    cta: 'Quero um sistema de conteúdo',
    solutionSummary: 'Uma ideia, muitas peças coerentes: filme, vertical, carrossel, anúncios.',
  },
  {
    id: 'exp05',
    sceneId: 'exp05',
    number: '05',
    title: 'Quando a comunicação responde',
    discipline: 'Chatbots & agentes inteligentes',
    headline: 'Sua empresa não precisa apenas transmitir mensagens. Pode conversar.',
    body: 'Experiências conversacionais desenvolvidas para informar, orientar e aproximar marcas de pessoas.',
    applications: ['Atendimento de lojas', 'Restaurantes', 'Qualificação de orçamentos', 'Orientação de produtos', 'Suporte inicial', 'Agentes com identidade de marca'],
    nature: 'Protótipo demonstrativo · respostas predefinidas, sem IA conectada',
    need: 'atendimento',
    cta: 'Quero um assistente',
    solutionSummary: 'Assistentes e agentes de atendimento com a voz da sua marca.',
  },
  {
    id: 'exp06',
    sceneId: 'exp06',
    number: '06',
    title: 'Quando o público entra na história',
    discipline: 'Games, gamificação & experiências interativas',
    headline: 'Existe uma diferença entre assistir a uma mensagem e fazer parte dela.',
    body: 'Jogos e experiências interativas transformam comunicação, aprendizado e relacionamento em participação ativa.',
    applications: ['Campanhas promocionais', 'Gamificação', 'Treinamento empresarial', 'Educação', 'Lançamentos', 'Ativação de marca', 'Eventos', 'Entretenimento'],
    nature: 'Protótipo jogável autoral · marca fictícia MARÉ',
    need: 'interativo',
    cta: 'Quero uma experiência interativa',
    solutionSummary: 'Jogos e ativações que transformam público em participante.',
  },
]

export const exp01Copy = {
  hudBefore: ['Captação real', 'Chroma key'],
  hudAfter: ['Cenário virtual', 'Luz integrada', 'IA + direção'],
  placeholder: 'Demonstração gerada com IA — pessoa e cenário fictícios.',
}

export const exp04Formats = [
  { id: 'film', label: 'Filme 16:9', ratio: 16 / 9 },
  { id: 'vertical', label: 'Vertical 9:16', ratio: 9 / 16 },
  { id: 'post', label: 'Post 1:1', ratio: 1 },
  { id: 'carousel', label: 'Carrossel 4:5', ratio: 4 / 5 },
  { id: 'story', label: 'Anúncio 4:5', ratio: 4 / 5 },
  { id: 'banner', label: 'Banner', ratio: 3.2 },
] as const

export const game = {
  title: 'Caça aos grãos',
  instructions: 'Leve o Grão até os 3 grãos dourados. Clique/toque nas casas ou use as setas.',
  beans: [
    { title: 'Origem', text: 'Grãos de altitude, colhidos maduros. (conteúdo fictício)' },
    { title: 'Torra', text: 'Torra média, notas de cacau e caramelo. (conteúdo fictício)' },
    { title: 'Ritual', text: 'Moa na hora: o aroma é metade da experiência. (conteúdo fictício)' },
  ],
  done: 'Desafio completo. Num projeto real, aqui o jogador ganharia um cupom, um brinde ou um conteúdo exclusivo.',
  coupon: 'MARE-DEMO',
  purpose: 'Função de comunicação: educar sobre o produto enquanto o público brinca.',
}

export const trajectory = {
  kicker: 'Ato V — A trajetória',
  title: 'Mais de duas décadas de imagem, ritmo e história.',
  intro:
    'Cada fase acrescentou uma frequência à mesma onda. Nenhuma foi substituída: elas se somam.',
  chapters: [
    { id: 'cinema', label: 'Cinema', text: 'A gramática da imagem em movimento.' },
    { id: 'cena', label: 'Direção de cena', text: 'Conduzir pessoas para que a verdade apareça diante da câmera.' },
    { id: 'foto', label: 'Direção de fotografia', text: 'Luz, lente e enquadramento como linguagem.' },
    { id: 'publi', label: 'Publicidade', text: 'Comunicar com clareza, em segundos, para gente real.' },
    { id: 'doc', label: 'Documentários', text: 'Escutar antes de narrar.' },
    { id: 'edicao', label: 'Edição', text: 'O ritmo que transforma material em sentido.' },
    { id: 'producao', label: 'Produção', text: 'Fazer acontecer: prazos, equipes, orçamentos.' },
    { id: 'ia', label: 'Inteligência artificial', text: 'Uma nova força aplicada a tudo o que veio antes.' },
  ],
  brandsTitle: 'Marcas e instituições na trajetória',
  /**
   * Preencha somente com informações autorizadas.
   * relation 'direta' = cliente direto. 'via' = colaboração através de produtora/agência (informe em `via`).
   */
  brands: [] as { name: string; relation: 'direta' | 'via'; via?: string }[],
  brandsEmpty:
    'Espaço reservado. As marcas serão listadas apenas com autorização — e colaborações feitas através de produtoras ou agências serão identificadas como tal.',
}

export const reveal = {
  kicker: 'Ato VI — A revelação',
  line1: 'Isto não era uma apresentação.',
  line2a: 'Era uma',
  line2b: 'demonstração.',
  body: 'Cada imagem, cada movimento, cada interação e cada transformação desta página foi concebida para comunicar uma ideia.',
  body2: 'Agora imagine essa mesma atenção aplicada à sua.',
  chain: ['onda', 'lente', 'geometria', 'ruptura', 'íris', 'captação', 'cenário', 'fachada', 'vapor', 'personagem', 'fotograma', 'peças', 'conversa', 'jogo', 'onda'],
}

export const contactCopy = {
  kicker: 'Ato VII — O próximo movimento',
  title: 'Agora imagine essa mesma lógica aplicada ao seu projeto.',
  sub: 'A próxima ideia pode ser a sua.',
  question: 'O que você precisa?',
  needs: [
    { id: 'video', label: 'Produzir ou editar um vídeo' },
    { id: 'divulgar', label: 'Divulgar um produto ou serviço' },
    { id: 'campanha', label: 'Criar uma campanha' },
    { id: 'transformar', label: 'Transformar a comunicação da empresa' },
    { id: 'personagem', label: 'Criar um personagem' },
    { id: 'atendimento', label: 'Desenvolver um sistema de atendimento' },
    { id: 'interativo', label: 'Criar uma experiência interativa' },
    { id: 'ideia', label: 'Materializar uma ideia ainda não definida' },
  ] as { id: NeedId; label: string }[],
  cta: 'Transformar uma ideia',
  ctaAlt: 'Iniciar um novo movimento',
  copy: 'Copiar briefing',
  copied: 'Briefing copiado',
  demoNote:
    'Modo demonstrativo: os canais diretos ainda não foram configurados. O botão gera e copia o seu briefing para você enviar quando quiser.',
}

export const manifestoFragments = {
  /** fragmentos do manifesto distribuídos pela narrativa (não exibidos como bloco longo) */
  problem: 'Talvez o problema nunca tenha sido tecnológico.',
  possible: 'Um filme pode deixar de ser apenas um filme. Uma narrativa pode responder a quem a experimenta.',
  formats: 'Uma ideia pode atravessar formatos sem perder sua identidade.',
  page: 'Inclusive esta página.',
  discover: 'Vamos descobrir.',
}
