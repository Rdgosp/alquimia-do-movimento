/**
 * MAPA DO PLANO-SEQUÊNCIA
 * Cada cena ocupa `len` alturas de tela (vh) de rolagem. A rolagem é a timeline.
 * preRoll/postRoll: quanto (em progresso local) a camada fica visível antes/depois do seu intervalo,
 * para que a cena seguinte já exista "por baixo" durante a passagem (continuidade causal).
 * rest: progresso usado no modo estático (movimento reduzido / sem animação) — o estado "resolvido".
 */
export type SceneDef = {
  id: string
  act: string
  label: string
  len: number
  lenMobile: number
  preRoll: number
  postRoll: number
  rest: number
}

export const SCENES: SceneDef[] = [
  { id: 'inicio', act: 'I', label: 'O conflito', len: 190, lenMobile: 160, preRoll: 0, postRoll: 0.02, rest: 0.1 },
  { id: 'engenharia', act: 'II', label: 'A engenharia do invisível', len: 460, lenMobile: 380, preRoll: 0.03, postRoll: 0.03, rest: 0.8 },
  { id: 'ruptura', act: 'III', label: 'A ruptura', len: 360, lenMobile: 300, preRoll: 0.06, postRoll: 0.01, rest: 0.6 },
  { id: 'exp01', act: 'IV', label: '01 · Transformar a realidade', len: 340, lenMobile: 280, preRoll: 0.17, postRoll: 0.02, rest: 0.7 },
  { id: 'exp02', act: 'IV', label: '02 · Transformar espaços', len: 360, lenMobile: 300, preRoll: 0.16, postRoll: 0.02, rest: 0.78 },
  { id: 'exp03', act: 'IV', label: '03 · Dar vida a uma identidade', len: 340, lenMobile: 280, preRoll: 0.06, postRoll: 0.02, rest: 0.85 },
  { id: 'exp04', act: 'IV', label: '04 · Na velocidade das ideias', len: 360, lenMobile: 300, preRoll: 0.05, postRoll: 0.02, rest: 0.75 },
  { id: 'exp05', act: 'IV', label: '05 · Quando a comunicação responde', len: 300, lenMobile: 260, preRoll: 0.05, postRoll: 0.03, rest: 0.6 },
  { id: 'exp06', act: 'IV', label: '06 · Quando o público entra na história', len: 300, lenMobile: 260, preRoll: 0.08, postRoll: 0.03, rest: 0.5 },
  { id: 'trajetoria', act: 'V', label: 'A trajetória', len: 320, lenMobile: 280, preRoll: 0.04, postRoll: 0.03, rest: 0.95 },
  { id: 'revelacao', act: 'VI', label: 'A revelação', len: 220, lenMobile: 190, preRoll: 0.04, postRoll: 0.1, rest: 0.75 },
]

export const sceneIndex = (id: string) => SCENES.findIndex((s) => s.id === id)
