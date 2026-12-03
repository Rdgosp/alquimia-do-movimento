export const PHI = 1.6180339887
export const INV_PHI = 1 / PHI

export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
/** progresso local de p dentro do intervalo [a,b] → 0..1 */
export const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a))
export const smooth = (t: number) => t * t * (3 - 2 * t)
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
export const easeIn = (t: number) => t * t * t
/** antecipação: recua levemente antes de avançar (peso) */
export const anticipate = (t: number) => {
  const s = 1.4
  return t * t * ((s + 1) * t - s)
}
/** sobe e desce dentro de [a,b] com platô: 0→1→0 */
export const pulse = (p: number, a: number, b: number, fade = 0.15) => {
  const w = (b - a) * fade
  return smooth(seg(p, a, a + w)) * (1 - smooth(seg(p, b - w, b)))
}

export const EASES = { linear: (t: number) => t, smooth, easeInOut, easeOut, easeIn, anticipate }
export type EaseName = keyof typeof EASES

export type Rect = { x: number; y: number; w: number; h: number }
export const lerpRect = (a: Rect, b: Rect, t: number): Rect => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  w: lerp(a.w, b.w, t),
  h: lerp(a.h, b.h, t),
})
/** transform CSS que leva o retângulo `from` (posição natural do elemento) até `to` */
export const rectTransform = (from: Rect, to: Rect) => {
  const sx = to.w / from.w
  const sy = to.h / from.h
  return `translate(${to.x - from.x}px, ${to.y - from.y}px) scale(${sx}, ${sy})`
}

/** Sequência de Fibonacci normalizada — usada como ritmo */
export const fibonacciStops = (n: number) => {
  const f = [1, 1]
  while (f.length < n) f.push(f[f.length - 1] + f[f.length - 2])
  const sum = f.slice(0, n).reduce((a, b) => a + b, 0)
  let acc = 0
  return f.slice(0, n).map((v) => {
    acc += v
    return acc / sum
  })
}
