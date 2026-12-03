/**
 * MÁQUINA DE ESTADOS LOCAL — assistente demonstrativo da marca fictícia MARÉ.
 * Não há modelo de IA conectado: as respostas são predefinidas (ver docs/EVOLUCAO.md para integração real via backend).
 */
export type ChatOption = { id: string; label: string }
export type ChatNode = { text: string | ((ctx: ChatCtx) => string); options: ChatOption[]; action?: 'contact' }
export type ChatCtx = { pessoas?: string; quando?: string }

const MENU: ChatOption[] = [
  { id: 'horarios', label: 'Horários' },
  { id: 'cardapio', label: 'Cardápio de hoje' },
  { id: 'evento', label: 'Café para um evento' },
  { id: 'onde', label: 'Onde fica?' },
]

export const NODES: Record<string, ChatNode> = {
  start: {
    text: 'Olá! Sou o assistente da MARÉ — uma demonstração com respostas predefinidas. Como posso ajudar?',
    options: MENU,
  },
  horarios: {
    text: 'Abrimos de terça a domingo, das 8h às 19h. (informação fictícia)',
    options: [...MENU.filter((o) => o.id !== 'horarios'), { id: 'meu', label: 'Isso serviria para mim?' }],
  },
  cardapio: {
    text: 'Hoje: espresso de onda lenta, coado da casa e bolo de fubá. Quer que eu separe um coado?',
    options: [
      { id: 'reservar', label: 'Separar um coado' },
      { id: 'start', label: 'Voltar' },
    ],
  },
  reservar: {
    text: 'Separado! Código MARE-042. É só mostrar no balcão. (simulação)',
    options: [...MENU.filter((o) => o.id !== 'cardapio'), { id: 'meu', label: 'Isso serviria para mim?' }],
  },
  evento: {
    text: 'Que bom! Para quantas pessoas?',
    options: [
      { id: 'p:até 20', label: 'Até 20' },
      { id: 'p:20 a 80', label: '20 a 80' },
      { id: 'p:mais de 80', label: 'Mais de 80' },
    ],
  },
  quando: {
    text: 'E para quando?',
    options: [
      { id: 'q:esta semana', label: 'Esta semana' },
      { id: 'q:este mês', label: 'Este mês' },
      { id: 'q:ainda não sei', label: 'Ainda não sei' },
    ],
  },
  resumo: {
    text: (c) =>
      `Resumo: café para ${c.pessoas}, ${c.quando}. Num atendimento real, este pedido chegaria à equipe já qualificado — sem idas e vindas.`,
    options: [
      { id: 'meu', label: 'Isso serviria para mim?' },
      { id: 'start', label: 'Recomeçar' },
    ],
  },
  onde: {
    text: 'Rua Fictícia, 1618. Sim: o número é a proporção áurea.',
    options: [...MENU.filter((o) => o.id !== 'onde'), { id: 'meu', label: 'Isso serviria para mim?' }],
  },
  meu: {
    text: 'Serviria. Um assistente como este pode atender a sua loja, restaurante ou empresa, com a voz da sua marca — e com IA real conectada quando fizer sentido.',
    options: [
      { id: 'contato', label: 'Quero um assistente' },
      { id: 'start', label: 'Recomeçar' },
    ],
  },
  contato: { text: 'Ótimo. Vou te levar até o contato.', options: [], action: 'contact' },
  fallback: {
    text: 'Sou uma demonstração com respostas predefinidas, então essa eu não sei. Tente uma das opções:',
    options: MENU,
  },
}

/** transição: opção escolhida → próximo nó (e contexto atualizado) */
export function step(optionId: string, ctx: ChatCtx): { node: string; ctx: ChatCtx } {
  if (optionId.startsWith('p:')) return { node: 'quando', ctx: { ...ctx, pessoas: optionId.slice(2) + ' pessoas' } }
  if (optionId.startsWith('q:')) return { node: 'resumo', ctx: { ...ctx, quando: optionId.slice(2) } }
  return { node: NODES[optionId] ? optionId : 'fallback', ctx }
}

/** texto livre → intenção por palavras-chave (sem IA) */
export function intent(text: string): string {
  const t = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
  if (/(hora|abre|aberto|fecha|funciona)/.test(t)) return 'horarios'
  if (/(cardapio|menu|cafe|bolo|espresso|coado|comer|beber)/.test(t)) return 'cardapio'
  if (/(evento|festa|orcamento|encomenda|empresa|casamento)/.test(t)) return 'evento'
  if (/(onde|endereco|local|chegar|rua)/.test(t)) return 'onde'
  if (/(assistente|chatbot|bot|meu negocio|minha empresa|quero um)/.test(t)) return 'meu'
  if (/^(oi|ola|bom dia|boa tarde|boa noite|e ai)/.test(t)) return 'start'
  return 'fallback'
}

export const nodeText = (id: string, ctx: ChatCtx) => {
  const n = NODES[id]
  return typeof n.text === 'function' ? n.text(ctx) : n.text
}
