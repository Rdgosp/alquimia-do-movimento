/**
 * ESTADOS DO MUNDO (Camadas 01 Atmosfera + 02 Matéria e Energia)
 * A onda é uma força persistente: nunca é desmontada, apenas muda de estado.
 * Os keyframes são posicionados no progresso local de cada cena; o controlador interpola entre eles.
 */
export type WorldState = {
  amp: number // amplitude da onda (altura relativa da tela)
  freq: number // frequência base
  harm: number // nº de harmônicos (razão áurea entre frequências) 1..8
  chaos: number // ruído orgânico 0..1
  len: number // meio-comprimento visível da linha (1 = borda a borda)
  cx: number // centro da linha (0..1 da largura)
  cy: number // centro vertical (0..1 da altura, 0 = topo)
  spread: number // separação entre fios paralelos
  lines: number // fios visíveis 1..9
  warm: number // cobre/latão na luz
  acid: number // verde ácido
  red: number // vermelho alquímico
  dim: number // intensidade global
  bg: number // 0 carbono → 1 petróleo
  lensX: number
  lensY: number
  lensR: number // raio relativo à altura
  lensOn: number
  lensOnly: number // fios visíveis apenas dentro da lente
  speed: number
  pulse: number // pulso radial (exp06 → trajetória) 0..1
}

export const DEFAULT_WORLD: WorldState = {
  amp: 0.06,
  freq: 3,
  harm: 3,
  chaos: 0.1,
  len: 1,
  cx: 0.5,
  cy: 0.58,
  spread: 0.012,
  lines: 7,
  warm: 0.3,
  acid: 0.1,
  red: 0,
  dim: 1,
  bg: 0.35,
  lensX: 0.66,
  lensY: 0.5,
  lensR: 0,
  lensOn: 0,
  lensOnly: 0,
  speed: 1,
  pulse: 0,
}

/** modo estático (movimento reduzido): a onda vira um horizonte calmo, sem lente */
export const STATIC_WORLD: WorldState = { ...DEFAULT_WORLD, amp: 0.025, cy: 0.93, dim: 0.35, lines: 4, chaos: 0, speed: 0, lensOn: 0, lensR: 0, lensOnly: 0 }

export type WorldKey = { scene: string; at: number; state: (mobile: boolean) => Partial<WorldState> }

const lensPos = (m: boolean) => (m ? { lensX: 0.5, lensY: 0.3 } : { lensX: 0.66, lensY: 0.5 })

export const WORLD_KEYS: WorldKey[] = [
  // ATO I — a onda surge como energia orgânica, com estrutura áurea por trás
  { scene: 'inicio', at: 0, state: (m) => ({ amp: m ? 0.045 : 0.05, freq: 2.6, harm: 4, chaos: 0.12, len: 1, cx: 0.5, cy: m ? 0.53 : 0.665, lines: 7, spread: 0.013, warm: 0.35, acid: 0.15, red: 0.05, dim: 1, bg: 0.4, lensOn: 0, lensR: 0, lensOnly: 0, ...lensPos(m) }) },
  { scene: 'inicio', at: 0.5, state: (m) => ({ amp: m ? 0.06 : 0.075, chaos: 0.22, acid: 0.25, cy: m ? 0.5 : 0.56 }) },
  // contração em ponto de luz no centro óptico
  { scene: 'inicio', at: 0.96, state: (m) => ({ amp: 0.0, len: 0.0, chaos: 0, lines: 1, spread: 0, cx: m ? 0.5 : 0.66, cy: m ? 0.3 : 0.5, warm: 0.8, acid: 0.05, bg: 0.2 }) },
  // ATO II — a energia entra na lente e é refratada
  { scene: 'engenharia', at: 0.06, state: (m) => ({ amp: 0.0, len: 0.0, lensOn: 1, lensR: m ? 0.15 : 0.2, lensOnly: 1, ...lensPos(m), cx: m ? 0.5 : 0.66, cy: m ? 0.3 : 0.5 }) },
  { scene: 'engenharia', at: 0.16, state: () => ({ amp: 0.05, len: 1, lines: 9, spread: 0.02, freq: 3, harm: 2, chaos: 0.02, warm: 0.7, cx: 0.5 }) },
  // olhar
  { scene: 'engenharia', at: 0.4, state: () => ({ amp: 0.06, harm: 3, freq: 3.2 }) },
  // ritmo: frequência acelera em proporção áurea
  { scene: 'engenharia', at: 0.5, state: () => ({ freq: 3.4, harm: 2, speed: 1 }) },
  { scene: 'engenharia', at: 0.64, state: () => ({ freq: 8.5, harm: 5, speed: 2.2 }) },
  // sentimento: matéria e calor
  { scene: 'engenharia', at: 0.74, state: () => ({ freq: 3, harm: 3, speed: 0.8, warm: 1, bg: 0.6 }) },
  { scene: 'engenharia', at: 0.9, state: (m) => ({ warm: 0.9, lensR: m ? 0.15 : 0.2, lensOn: 1, bg: 0.5 }) },
  // estrutura → grade (lente se recolhe, a onda volta a ser fio à esquerda)
  { scene: 'ruptura', at: 0.0, state: () => ({ lensOn: 0, lensR: 0, lensOnly: 0, amp: 0.02, len: 1, lines: 3, spread: 0.006, cx: 0.5, cy: 0.8, warm: 0.2, acid: 0.05, red: 0, bg: 0.15, dim: 0.55, chaos: 0, freq: 2, harm: 2 }) },
  { scene: 'ruptura', at: 0.3, state: () => ({ amp: 0.1, chaos: 0.5, red: 0.5, acid: 0.3, dim: 0.8, lines: 6, spread: 0.016, freq: 3.5, harm: 6 }) },
  { scene: 'ruptura', at: 0.6, state: () => ({ amp: 0.13, chaos: 0.7, red: 0.8, acid: 0.5, dim: 0.85, lines: 7 }) },
  { scene: 'ruptura', at: 0.9, state: () => ({ amp: 0.05, chaos: 0.3, red: 0.3, acid: 0.6, dim: 0.5, lines: 5, cy: 0.5 }) },
  // ATO IV — a onda vira atmosfera discreta sob as demonstrações
  { scene: 'exp01', at: 0.1, state: () => ({ amp: 0.03, chaos: 0.1, red: 0.05, acid: 0.4, dim: 0.25, cy: 0.9, lines: 4, spread: 0.01, freq: 2, harm: 3, warm: 0.4, bg: 0.5 }) },
  { scene: 'exp02', at: 0.5, state: () => ({ warm: 0.8, acid: 0.2, dim: 0.22 }) },
  { scene: 'exp03', at: 0.5, state: () => ({ warm: 0.9, acid: 0.15, dim: 0.2, cy: 0.88 }) },
  { scene: 'exp04', at: 0.4, state: () => ({ freq: 5, harm: 4, speed: 1.6, acid: 0.35, dim: 0.25, cy: 0.9 }) },
  { scene: 'exp05', at: 0.5, state: () => ({ freq: 2.4, harm: 2, speed: 0.8, acid: 0.5, dim: 0.22 }) },
  { scene: 'exp06', at: 0.5, state: () => ({ acid: 0.7, warm: 0.5, dim: 0.22, pulse: 0 }) },
  // pulso do tabuleiro → onda
  { scene: 'exp06', at: 0.96, state: () => ({ pulse: 1, dim: 0.8, acid: 0.6 }) },
  // ATO V — cada fase acrescenta um harmônico
  { scene: 'trajetoria', at: 0.06, state: (m) => ({ pulse: 0, amp: m ? 0.045 : 0.06, cy: m ? 0.39 : 0.51, lines: 5, spread: 0.008, harm: 1, freq: 2.2, chaos: 0.02, dim: 0.95, warm: 0.6, acid: 0.15, red: 0.05, speed: 0.7, bg: 0.35 }) },
  { scene: 'trajetoria', at: 0.9, state: () => ({ harm: 8, amp: 0.085, chaos: 0.06, warm: 0.9 }) },
  // ATO VI — silêncio
  { scene: 'revelacao', at: 0.12, state: () => ({ amp: 0.006, harm: 1, freq: 1.2, lines: 1, spread: 0, chaos: 0, dim: 0.65, warm: 0.15, acid: 0.02, red: 0, speed: 0.25, cy: 0.8, bg: 0.1 }) },
  { scene: 'revelacao', at: 0.92, state: () => ({ amp: 0.03, lines: 3, spread: 0.01, harm: 3, freq: 2.4, warm: 0.5, acid: 0.2, dim: 0.7, speed: 0.6, cy: 0.74, bg: 0.3 }) },
]
