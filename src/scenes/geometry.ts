import { PHI } from '../continuity/math'

export type Sq = { x: number; y: number; s: number; arc: string; start: [number, number] }

/**
 * Construção do retângulo áureo por subdivisão sucessiva em quadrados.
 * Retorna os quadrados, o caminho da espiral (arcos encadeados) e o polo (olho da espiral).
 * A matemática constrói a composição — o olhar é conduzido ao polo.
 */
export function goldenConstruction(width: number, n = 9) {
  let x = 0
  let y = 0
  let w = width
  let h = width / PHI
  const squares: Sq[] = []
  for (let i = 0; i < n + 14; i++) {
    const d = i % 4
    let sq: Sq
    if (d === 0) {
      const s = h
      sq = { x, y, s, start: [x, y + s], arc: `A ${s} ${s} 0 0 1 ${x + s} ${y}` }
      x += s
      w -= s
    } else if (d === 1) {
      const s = w
      sq = { x, y, s, start: [x, y], arc: `A ${s} ${s} 0 0 1 ${x + s} ${y + s}` }
      y += s
      h -= s
    } else if (d === 2) {
      const s = h
      sq = { x: x + w - s, y, s, start: [x + w, y], arc: `A ${s} ${s} 0 0 1 ${x + w - s} ${y + s}` }
      w -= s
    } else {
      const s = w
      sq = { x, y: y + h - s, s, start: [x + s, y + h], arc: `A ${s} ${s} 0 0 1 ${x} ${y + h - s}` }
      h -= s
    }
    squares.push(sq)
  }
  const pole: [number, number] = [x + w / 2, y + h / 2]
  const visible = squares.slice(0, n)
  const spiral = `M ${visible[0].start[0]} ${visible[0].start[1]} ` + squares.slice(0, n + 6).map((s) => s.arc).join(' ')
  return { squares: visible, spiral, pole, width, height: width / PHI }
}

/** caminho de uma curva em S (vapor / vinco do grão) — compartilhado entre cenas 02 e 03 */
export const S_CURVE = 'M200 92 C 140 160 262 228 200 300 C 162 344 214 384 200 410'
export const BEAN_VIEWBOX = '0 0 400 500'
