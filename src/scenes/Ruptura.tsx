import { useRef } from 'react'
import { SceneLayer, useScene, setStyle } from '../continuity/useScene'
import { act3 } from '../content/content'
import { seg, smooth, easeInOut, pulse, lerp, clamp } from '../continuity/math'
import { T } from '../continuity/transitions'

const MAX = 60
const IRIS = T('ruptura>exp01').range

/**
 * ATO III — A RUPTURA
 * Uma grade perfeita (as regras). A onda a atravessa: cada módulo é deslocado pelo seno da sua distância
 * ao front de onda — caos com lógica interna. A ruptura revela a cor que estava por baixo.
 * Os módulos então se reorganizam como lâminas de um diafragma, que se abre para a primeira aplicação concreta.
 */
export function Ruptura() {
  const tiles = useRef<(HTMLDivElement | null)[]>([])
  const mask = useRef<HTMLDivElement>(null)
  const glow = useRef<HTMLDivElement>(null)
  const lines = useRef<(HTMLElement | null)[]>([])
  const chars = useRef<(HTMLSpanElement | null)[]>([])
  const layout = useRef({ vw: 0, vh: 0, cols: 0, rows: 0, tw: 0, th: 0 })

  useScene('ruptura', (p, ctx) => {
    const L = layout.current
    const cols = ctx.mobile ? 5 : 10
    const rows = ctx.mobile ? 8 : 6
    if (L.vw !== ctx.vw || L.vh !== ctx.vh) {
      Object.assign(L, { vw: ctx.vw, vh: ctx.vh, cols, rows, tw: ctx.vw / cols, th: ctx.vh / rows })
      tiles.current.forEach((el, i) => {
        if (!el) return
        const on = i < cols * rows
        el.style.display = on ? 'block' : 'none'
        el.style.width = `${L.tw}px`
        el.style.height = `${L.th}px`
        el.style.left = `${(i % cols) * L.tw}px`
        el.style.top = `${Math.floor(i / cols) * L.th}px`
      })
    }
    const pre = seg(ctx.raw, -0.06, 0.06)
    const front = lerp(-0.25, 1.35, smooth(seg(p, 0.14, 0.62))) * ctx.vw
    const reveal = smooth(seg(p, 0.44, 0.62))
    const iris = easeInOut(seg(p, IRIS[0] - 0.02, IRIS[0] + 0.1))
    const open = easeInOut(seg(p, IRIS[0] + 0.12, IRIS[1]))
    const N = ctx.mobile ? 10 : 12
    const vmin = Math.min(ctx.vw, ctx.vh)
    const diag = Math.hypot(ctx.vw, ctx.vh)
    const inner = lerp(vmin * 0.035, diag * 0.75, open)
    const bladeH = vmin * 0.42
    const rIris = inner + bladeH / 2
    const bladeW = 2.3 * rIris * Math.tan(Math.PI / N) + 30
    const t = ctx.staticMode ? 0 : ctx.time

    const n = L.cols * L.rows
    for (let i = 0; i < n; i++) {
      const el = tiles.current[i]
      if (!el) continue
      const cx = ((i % L.cols) + 0.5) * L.tw
      const cy = (Math.floor(i / L.cols) + 0.5) * L.th
      const behind = clamp((front - cx) / (ctx.vw * 0.35))
      const A = smooth(behind) * (1 - iris)
      const phase = cx * 0.012 + cy * 0.006 - p * 14
      const s = Math.sin(phase)
      const c = Math.cos(phase * 0.7 + t * 0.4)
      let tx = A * c * L.tw * 0.12
      let ty = A * s * L.th * 0.28
      let rot = A * s * 16
      let sc = lerp(0.94, 1, pre) * (1 - reveal * 0.42 * Math.abs(s) * (1 - iris))
      let w = L.tw
      let h = L.th
      let op = 1
      if (iris > 0) {
        if (i < N) {
          // lâmina do diafragma
          const th = (i / N) * Math.PI * 2 + open * 0.8
          const bx = ctx.vw / 2 + Math.cos(th) * rIris
          const by = ctx.vh / 2 + Math.sin(th) * rIris
          const fx = cx + tx
          const fy = cy + ty
          tx = lerp(fx, bx, iris) - cx
          ty = lerp(fy, by, iris) - cy
          rot = lerp(rot, (th * 180) / Math.PI + 90, iris)
          w = lerp(L.tw, bladeW, iris)
          h = lerp(L.th, bladeH, iris)
          sc = lerp(sc, 1, iris)
        } else {
          op = 1 - iris
          sc *= 1 - iris * 0.5
        }
      }
      const fill = Math.pow(A * Math.abs(s), 2) * 0.28 * (1 - iris) + (i < N ? iris * 0.3 : 0)
      setStyle(el, {
        transform: `translate(${tx}px, ${ty}px) rotate(${rot}deg) scale(${(w / L.tw) * sc}, ${(h / L.th) * sc})`,
        opacity: op,
        '--fill': fill.toFixed(3),
        '--tile-fill': s > 0.55 ? '#D9472B' : s < -0.97 ? '#A6FF2D' : '#B87540',
        borderColor: i < N && iris > 0 ? `rgba(196,151,61,${0.25 + iris * 0.6})` : `rgba(232,224,208,${0.1 + A * 0.25})`,
      })
    }
    setStyle(glow.current, { opacity: reveal * (1 - iris) })
    setStyle(mask.current, {
      opacity: smooth(seg(p, IRIS[0] - 0.02, IRIS[0] + 0.05)),
      background: `radial-gradient(circle at 50% 50%, transparent ${inner}px, rgba(196,151,61,.55) ${inner + 1.5}px, #0D0D0D ${inner + 3}px)`,
    })

    const ranges: [number, number][] = [
      [0.0, 0.2],
      [0.17, 0.42],
      [0.39, 0.66],
      [0.63, 0.82],
    ]
    lines.current.forEach((el, i) => {
      const [a, b] = ranges[i]
      const v = i === 0 ? 1 - smooth(seg(p, 0.15, 0.2)) : pulse(p, a, b, 0.14)
      setStyle(el, { opacity: v * (i === 0 ? smooth(seg(ctx.raw, -0.04, 0.03)) : 1), transform: `translateY(calc(-50% + ${(1 - v) * 20}px))` })
    })
    // "A ruptura revela." — letras deslocadas pela mesma onda que rompe a grade
    const rv = smooth(seg(p, 0.47, 0.58))
    chars.current.forEach((el, i) => {
      const ph = i * 0.7 - p * 30
      setStyle(el, { transform: `translate(${Math.cos(ph) * 3 * rv}px, ${Math.sin(ph) * 14 * rv}px) rotate(${Math.sin(ph) * 8 * rv}deg)`, opacity: smooth(seg(p, 0.46 + i * 0.004, 0.5 + i * 0.004)) })
    })
  })

  return (
    <SceneLayer id="ruptura" label="A ruptura" z={4}>
      <div className="a3-glow" ref={glow} aria-hidden="true" />
      <div className="a3-grid" aria-hidden="true">
        {Array.from({ length: MAX }, (_, i) => (
          <div
            key={i}
            className="a3-tile"
            ref={(el) => {
              tiles.current[i] = el
            }}
            style={{ background: 'rgba(13,13,13,0.78)' }}
          />
        ))}
      </div>
      <div className="a3-mask" ref={mask} aria-hidden="true" />
      <div className="a3-text">
        <div className="a3-line" ref={(el) => void (lines.current[0] = el)}>
          <p className="kicker">{act3.kicker}</p>
          <h2 className="a3-rules t-struct">{act3.rules}</h2>
        </div>
        <p className="a3-line a3-obstacle" ref={(el) => void (lines.current[1] = el)}>
          {act3.obstacle}
        </p>
        <p className="a3-line a3-pair" ref={(el) => void (lines.current[2] = el)}>
          <span className="order t-struct">{act3.order}</span>
          <span className="rupt t-expr" aria-label={act3.rupture}>
            {(() => {
              // letras animadas individualmente, mas agrupadas por palavra (nunca quebra no meio)
              let k = 0
              return act3.rupture.split(' ').map((word, w) => (
                <span key={w} style={{ display: 'inline-block', whiteSpace: 'nowrap', marginRight: '0.25em' }} aria-hidden="true">
                  {[...word].map((ch) => {
                    const i = k++
                    return (
                      <span
                        key={i}
                        style={{ display: 'inline-block' }}
                        ref={(el) => {
                          chars.current[i] = el
                        }}
                      >
                        {ch}
                      </span>
                    )
                  })}
                </span>
              ))
            })()}
          </span>
        </p>
        <p className="a3-line a3-ai" ref={(el) => void (lines.current[3] = el)}>
          <span className="a">{act3.ai1}</span>
          <span className="b t-struct">
            {act3.ai2.split('força')[0]}
            <em className="t-expr">força</em>
            {act3.ai2.split('força')[1]}
          </span>
        </p>
      </div>
    </SceneLayer>
  )
}
