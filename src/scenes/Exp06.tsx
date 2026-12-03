import { useCallback, useEffect, useRef, useState } from 'react'
import { SceneLayer, useScene, setStyle } from '../continuity/useScene'
import { experiences, game } from '../content/content'
import { seg, smooth, easeInOut, lerp } from '../continuity/math'
import { T } from '../continuity/transitions'
import { ExpCopy } from '../components/ExpCopy'
import { media } from '../content/media'
import { prefersReduced } from '../components/bus'

const exp = experiences[5]
const OUT = T('exp06>trajetoria').range
const SIZE = 7
const START = { x: 3, y: 3 }
const BEANS = [
  { x: 1, y: 1 },
  { x: 5, y: 1 },
  { x: 2, y: 5 },
]
const BLOCKS = new Set(['2,3', '4,2', '5,4', '1,4', '3,1'])
const key = (x: number, y: number) => `${x},${y}`
const free = (x: number, y: number) => x >= 0 && y >= 0 && x < SIZE && y < SIZE && !BLOCKS.has(key(x, y))

function bfs(from: { x: number; y: number }, to: { x: number; y: number }) {
  const prev = new Map<string, string | null>([[key(from.x, from.y), null]])
  const q = [from]
  while (q.length) {
    const c = q.shift()!
    if (c.x === to.x && c.y === to.y) break
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const n = { x: c.x + dx, y: c.y + dy }
      const k = key(n.x, n.y)
      if (free(n.x, n.y) && !prev.has(k)) {
        prev.set(k, key(c.x, c.y))
        q.push(n)
      }
    }
  }
  const path: { x: number; y: number }[] = []
  let k: string | null | undefined = key(to.x, to.y)
  if (!prev.has(k)) return path
  while (k && k !== key(from.x, from.y)) {
    const [x, y] = k.split(',').map(Number)
    path.unshift({ x, y })
    k = prev.get(k)
  }
  return path
}

/**
 * EXPERIÊNCIA 06 — QUANDO O PÚBLICO ENTRA NA HISTÓRIA
 * A tela inclinada da cena 05 é agora o chão de um pequeno mundo. O visitante conduz o Grão
 * até três grãos dourados; cada um revela uma informação do produto (função: educar brincando).
 * Concluir libera um cupom demonstrativo. Saída: o tabuleiro emite um pulso que volta a ser a onda.
 */
export function Exp06() {
  const space = useRef<HTMLDivElement>(null)
  const board = useRef<HTMLDivElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const hud = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState(START)
  const [got, setGot] = useState<number[]>([])
  const [info, setInfo] = useState<string>(game.instructions)
  const walking = useRef<number | null>(null)
  const posRef = useRef(START)
  posRef.current = pos

  const arrive = useCallback((p: { x: number; y: number }) => {
    const i = BEANS.findIndex((b) => b.x === p.x && b.y === p.y)
    if (i >= 0)
      setGot((g) => {
        if (g.includes(i)) return g
        const ng = [...g, i]
        const b = game.beans[i]
        setInfo(ng.length === BEANS.length ? game.done : `${b.title}: ${b.text}`)
        return ng
      })
  }, [])

  const walkTo = useCallback(
    (x: number, y: number) => {
      if (!free(x, y)) return
      if (walking.current) window.clearInterval(walking.current)
      const path = bfs(posRef.current, { x, y })
      if (!path.length) return
      const stepMs = prefersReduced() ? 30 : 150
      walking.current = window.setInterval(() => {
        const n = path.shift()
        if (!n) {
          window.clearInterval(walking.current!)
          walking.current = null
          return
        }
        setPos(n)
        arrive(n)
      }, stepMs)
    },
    [arrive],
  )
  useEffect(() => () => void (walking.current && window.clearInterval(walking.current)), [])

  const onKey = (e: React.KeyboardEvent) => {
    const d: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] }
    const v = d[e.key]
    if (!v) return
    e.preventDefault()
    const n = { x: posRef.current.x + v[0], y: posRef.current.y + v[1] }
    if (free(n.x, n.y)) {
      setPos(n)
      arrive(n)
      ;(board.current?.querySelector(`[data-xy="${n.x},${n.y}"]`) as HTMLButtonElement | null)?.focus()
    }
  }

  useScene('exp06', (p, ctx) => {
    const { vw, vh, mobile } = ctx
    const size = mobile ? Math.min(vw * 0.82, vh * 0.4) : Math.min(vh * 0.62, vw * 0.42)
    const cx = mobile ? vw * 0.5 : vw * 0.33
    const cy = mobile ? vh * 0.3 : vh * 0.55
    const intro = easeInOut(seg(p, 0.0, 0.14))
    const out = easeInOut(seg(p, OUT[0], OUT[1]))
    setStyle(space.current, { left: `${cx - size / 2}px`, top: `${cy - size / 2}px`, width: `${size}px`, height: `${size}px` })
    setStyle(board.current, {
      transform: `rotateX(${lerp(54, 54, intro)}deg) rotateZ(${lerp(0, -8, intro) * (1 - out)}deg) scale(${lerp(1.15, 1, intro) * (1 - out * 0.85)})`,
      opacity: smooth(seg(ctx.raw, -0.03, 0.05)) * (1 - smooth(seg(out, 0.6, 1))),
    })
    setStyle(ring.current, { transform: `translate(-50%, -50%) scale(${out * 6})`, opacity: out > 0 ? 1 - out : 0 })
    setStyle(hud.current, { opacity: smooth(seg(p, 0.1, 0.18)) * (1 - seg(p, 0.76, 0.82)) })
    const copyEnd = mobile ? 0.4 : 0.76
    setStyle(copy.current, { '--o': (smooth(seg(p, 0.1, 0.24)) * (1 - smooth(seg(p, copyEnd, copyEnd + 0.06)))).toFixed(3), visibility: mobile && p > copyEnd + 0.06 ? 'hidden' : 'inherit' })
  })

  const done = got.length === BEANS.length
  return (
    <SceneLayer id="exp06" label={`Experiência ${exp.number}: ${exp.title}`} z={2}>
      <div className="e6-space" ref={space}>
        <div className="e6-ring" ref={ring} aria-hidden="true" />
        <div className="e6-board" ref={board} role="grid" aria-label={`Tabuleiro ${game.title}. Use as setas ou toque nas casas.`} onKeyDown={onKey}>
          {Array.from({ length: SIZE * SIZE }, (_, i) => {
            const x = i % SIZE
            const y = Math.floor(i / SIZE)
            const blocked = BLOCKS.has(key(x, y))
            const bean = BEANS.findIndex((b) => b.x === x && b.y === y)
            const here = pos.x === x && pos.y === y
            return (
              <button
                key={i}
                data-xy={`${x},${y}`}
                className={`e6-tile ${blocked ? 'blocked' : ''} ${(x + y) % 2 ? 'alt' : ''}`}
                disabled={blocked}
                tabIndex={here ? 0 : -1}
                aria-label={`Casa ${x + 1}, ${y + 1}${blocked ? ', bloqueada' : ''}${bean >= 0 && !got.includes(bean) ? ', grão dourado' : ''}${here ? ', Grão está aqui' : ''}`}
                onClick={() => walkTo(x, y)}
              >
                {blocked && <span className="e6-block" aria-hidden="true" />}
                {bean >= 0 && !got.includes(bean) && <span className="e6-bean" aria-hidden="true" />}
              </button>
            )
          })}
          <div className="e6-token" style={{ left: `${((pos.x + 0.5) / SIZE) * 100}%`, top: `${((pos.y + 0.5) / SIZE) * 100}%` }} aria-hidden="true">
            <div className="e6-token-up">
              <img className="render-fit" src={media.grao} alt="" decoding="async" />
            </div>
          </div>
        </div>
      </div>
      <div className="e6-hud" ref={hud}>
        <div className="t-tech e6-score">
          {game.title} · {got.length}/{BEANS.length} grãos
          <span className="tag tag--demo">protótipo</span>
        </div>
        <p className="e6-info" aria-live="polite">
          {info}
        </p>
        {done && (
          <p className="e6-coupon t-tech">
            Cupom demonstrativo: <b>{game.coupon}</b>
          </p>
        )}
      </div>
      <ExpCopy ref={copy} exp={exp} />
    </SceneLayer>
  )
}
