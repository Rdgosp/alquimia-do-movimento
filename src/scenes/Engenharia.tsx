import { useMemo, useRef } from 'react'
import { SceneLayer, useScene, setStyle } from '../continuity/useScene'
import { act2 } from '../content/content'
import { seg, smooth, easeInOut, pulse, lerp, fibonacciStops, PHI } from '../continuity/math'
import { T } from '../continuity/transitions'
import { goldenConstruction } from './geometry'
import { controller } from '../continuity/controller'

const OUT = T('engenharia>ruptura').range
const R = 238 // raio de referência da lente (unidades do SVG); recalculado para coincidir com o shader
const BARS = 13
const fib = fibonacciStops(BARS)

/**
 * ATO II — A ENGENHARIA DO INVISÍVEL
 * O ponto de luz entra no instrumento óptico. Cada afirmação tem sua demonstração:
 * olhar → a construção áurea conduz o olhar até o polo da espiral (onde está a lente);
 * ritmo → os mesmos 13 cortes mudam de intervalo (uniforme → Fibonacci) e a onda acelera;
 * sentimento → os mesmos dados ganham relevo, luz e calor.
 */
export function Engenharia() {
  const gold = useMemo(() => {
    const g = goldenConstruction(760, 9)
    return { ...g, ox: -g.pole[0], oy: -g.pole[1] }
  }, [])
  const dots = useMemo(() => {
    const out: { x: number; y: number; v: string; h: number }[] = []
    for (let j = 0; j < 7; j++)
      for (let i = 0; i < 17; i++) {
        const x = -420 + i * 52.5
        const y = 300 + j * 26
        const h = Math.sin(i * 0.55) * 60 + Math.sin(i * 0.21 + 1) * 80 + Math.cos(j * 0.9) * 20
        out.push({ x, y, h, v: ((i * 7 + j * 13) % 97).toString().padStart(2, '0') })
      }
    return out
  }, [])

  const inst = useRef<HTMLDivElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const rings = useRef<SVGGElement>(null)
  const ringA = useRef<SVGGElement>(null)
  const ringB = useRef<SVGGElement>(null)
  const ringC = useRef<SVGGElement>(null)
  const goldG = useRef<SVGGElement>(null)
  const spiral = useRef<SVGPathElement>(null)
  const sqRefs = useRef<(SVGRectElement | null)[]>([])
  const bars = useRef<(SVGRectElement | null)[]>([])
  const barsG = useRef<SVGGElement>(null)
  const dotsG = useRef<SVGGElement>(null)
  const dotRefs = useRef<(SVGGElement | null)[]>([])
  const sun = useRef<SVGCircleElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const intro = useRef<HTMLParagraphElement>(null)
  const beats = useRef<(HTMLParagraphElement | null)[]>([])
  const idx = useRef<(HTMLLIElement | null)[]>([])
  const sight = useRef<SVGPathElement>(null)
  const sightSvg = useRef<SVGSVGElement>(null)

  useScene('engenharia', (p, ctx) => {
    // lente do SVG coincide com a lente do shader
    const wpx = inst.current?.offsetWidth || 1
    const lensPx = (ctx.mobile ? 0.15 : 0.2) * ctx.vh
    const scale = (lensPx / wpx) * 1000 / R

    const enter = easeInOut(seg(p, 0.02, 0.12))
    const out = easeInOut(seg(p, OUT[0], OUT[1]))
    setStyle(rings.current, { transform: `scale(${scale * lerp(0.6, 1, enter)})`, opacity: enter * (1 - out) })
    // engrenagem: anéis em razão áurea de rotação
    const rot = p * 360
    setStyle(ringA.current, { transform: `rotate(${rot * 0.25}deg)` })
    setStyle(ringB.current, { transform: `rotate(${-rot * 0.25 * PHI}deg)` })
    setStyle(ringC.current, { transform: `rotate(${rot * 0.25 * PHI * PHI}deg)` })

    // OLHAR — construção áurea
    const look = seg(p, 0.2, 0.42)
    const goldOn = 1 - seg(p, 0.86, 0.95) * 0.0
    setStyle(goldG.current, {
      opacity: smooth(seg(p, 0.18, 0.24)) * goldOn * (1 - out * 0.6),
      transform: `scale(${scale * lerp(1, 3.2, out)})`,
    })
    sqRefs.current.forEach((el, i) => {
      const k = smooth(seg(look, i * 0.07, i * 0.07 + 0.25))
      setStyle(el, { strokeDashoffset: (1 - k) * 1, opacity: 0.25 + 0.5 * k * (1 - seg(p, 0.46, 0.55) * 0.6) })
    })
    setStyle(spiral.current, { strokeDashoffset: 1 - smooth(seg(look, 0.25, 0.95)), opacity: 1 - seg(p, 0.5, 0.6) * 0.7 })

    // RITMO — mesmos cortes, intervalos diferentes
    const rhythm = smooth(seg(p, 0.48, 0.64))
    setStyle(barsG.current, { opacity: pulse(p, 0.43, 0.7, 0.12), transform: `scale(${scale})` })
    bars.current.forEach((el, i) => {
      const uni = i / (BARS - 1)
      const f = i === 0 ? 0 : fib[i - 1] / fib[BARS - 2]
      const u = lerp(uni, Math.min(1, f), rhythm)
      const x = -440 + u * 880
      const beat = ctx.staticMode ? 0.5 : 0.5 + 0.5 * Math.sin(ctx.time * (2 + rhythm * 6) - i * (0.4 + rhythm))
      setStyle(el, { transform: `translate(${x}px, 0) scaleY(${0.3 + beat * 0.7})` })
    })

    // SENTIMENTO — dados ganham relevo, luz e matéria
    const feel = smooth(seg(p, 0.66, 0.86))
    setStyle(dotsG.current, { opacity: pulse(p, 0.63, 0.92, 0.1), transform: `scale(${scale})` })
    dotRefs.current.forEach((el, i) => {
      const d = dots[i]
      const k = smooth(seg(feel, (i % 17) / 40, (i % 17) / 40 + 0.6))
      const lift = -d.h * k - 120 * k
      setStyle(el, { transform: `translate(${d.x}px, ${d.y + lift}px)`, '--k': k.toFixed(3) })
    })
    setStyle(sun.current, { opacity: feel * 0.9, transform: `scale(${scale}) translateY(${lerp(260, 40, feel)}px)` })

    // texto e índice acumulado
    setStyle(copy.current, { opacity: smooth(seg(p, 0.04, 0.12)) * (1 - out) })
    setStyle(intro.current, { opacity: 1 - seg(p, 0.18, 0.22) * 0.55 })
    const ranges: [number, number][] = [
      [0.18, 0.46],
      [0.44, 0.67],
      [0.65, 0.92],
    ]
    beats.current.forEach((el, i) => {
      const [a, b] = ranges[i]
      const v = pulse(p, a, b, 0.16)
      const leaving = seg(p, b - (b - a) * 0.16, b)
      setStyle(el, { opacity: v, transform: `translateY(${(1 - smooth(seg(p, a, a + 0.04))) * 24 + leaving * -16}px) scaleY(${1 - leaving * 0.6})` })
      idx.current[i]?.classList.toggle('on', p > a + 0.02)
    })

    // linha de visada: do texto até o polo (olho) — o olhar é literalmente conduzido
    const beatEl = beats.current[0]
    if (beatEl && sight.current && sightSvg.current) {
      const r = beatEl.getBoundingClientRect()
      const lx = (ctx.mobile ? 0.5 : 0.66) * ctx.vw
      const ly = (ctx.mobile ? 0.3 : 0.5) * ctx.vh
      const sx = ctx.mobile ? r.left + 40 : r.right + 12
      const sy = ctx.mobile ? r.top - 10 : r.top + r.height * 0.3
      const d = ctx.mobile
        ? `M ${sx} ${sy} C ${sx} ${sy - 80}, ${lx} ${ly + 120}, ${lx} ${ly}`
        : `M ${sx} ${sy} C ${sx + 160} ${sy}, ${lx - 200} ${ly}, ${lx} ${ly}`
      sight.current.setAttribute('d', d)
      setStyle(sight.current, { strokeDashoffset: 1 - smooth(seg(p, 0.26, 0.38)), opacity: pulse(p, 0.24, 0.46, 0.15) })
    }
    void controller
  })

  return (
    <SceneLayer id="engenharia" label="A engenharia do invisível" z={2}>
      <div className="a2-instrument" ref={inst} aria-hidden="true">
        <svg ref={svg} viewBox="-500 -500 1000 1000">
          <defs>
            <radialGradient id="a2sun" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#E8E0D0" stopOpacity="0.95" />
              <stop offset="0.25" stopColor="#C4973D" stopOpacity="0.7" />
              <stop offset="1" stopColor="#B87540" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle ref={sun} cx="0" cy="0" r="200" fill="url(#a2sun)" opacity="0" style={{ transformBox: 'view-box', transformOrigin: '0 0' }} />
          {/* construção áurea, polo no centro óptico */}
          <g ref={goldG} style={{ transformOrigin: '0 0' }} opacity="0">
            <g transform={`translate(${gold.ox} ${gold.oy})`}>
              {gold.squares.map((s, i) => (
                <rect
                  key={i}
                  ref={(el) => {
                    sqRefs.current[i] = el
                  }}
                  x={s.x}
                  y={s.y}
                  width={s.s}
                  height={s.s}
                  fill="none"
                  stroke="#C4973D"
                  strokeWidth="1.2"
                  vectorEffect="non-scaling-stroke"
                  pathLength={1}
                  strokeDasharray="1"
                />
              ))}
              <path ref={spiral} d={gold.spiral} fill="none" stroke="#E8E0D0" strokeWidth="1.6" vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray="1" />
            </g>
          </g>
          {/* anéis mecânicos da lente */}
          <g ref={rings} style={{ transformOrigin: '0 0' }} opacity="0">
            <g ref={ringA} style={{ transformOrigin: '0 0' }}>
              <circle r={R * 1.08} fill="none" stroke="#C4973D" strokeOpacity="0.7" vectorEffect="non-scaling-stroke" />
              {Array.from({ length: 72 }, (_, i) => {
                const a = (i / 72) * Math.PI * 2
                const l = i % 6 === 0 ? 16 : 7
                return <line key={i} x1={Math.cos(a) * R * 1.08} y1={Math.sin(a) * R * 1.08} x2={Math.cos(a) * (R * 1.08 + l)} y2={Math.sin(a) * (R * 1.08 + l)} stroke="#C4973D" strokeOpacity="0.8" vectorEffect="non-scaling-stroke" />
              })}
            </g>
            <g ref={ringB} style={{ transformOrigin: '0 0' }}>
              <circle r={R * 1.3} fill="none" stroke="#B87540" strokeOpacity="0.5" strokeDasharray="2 6" vectorEffect="non-scaling-stroke" />
            </g>
            <g ref={ringC} style={{ transformOrigin: '0 0' }}>
            </g>
            <line x1={-R * 1.9} y1="0" x2={-R * 1.15} y2="0" stroke="#E8E0D0" strokeOpacity="0.3" vectorEffect="non-scaling-stroke" />
            <line x1={R * 1.15} y1="0" x2={R * 1.9} y2="0" stroke="#E8E0D0" strokeOpacity="0.3" vectorEffect="non-scaling-stroke" />
          </g>
          {/* ritmo */}
          <g ref={barsG} style={{ transformOrigin: '0 0' }} opacity="0">
            <line x1="-460" y1="330" x2="460" y2="330" stroke="#E8E0D0" strokeOpacity="0.25" vectorEffect="non-scaling-stroke" />
            {Array.from({ length: BARS }, (_, i) => (
              <rect
                key={i}
                ref={(el) => {
                  bars.current[i] = el
                }}
                x="-3"
                y="250"
                width="6"
                height="80"
                fill={i % 5 === 0 ? '#A6FF2D' : '#E8E0D0'}
                style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}
              />
            ))}
            <text x="-460" y="365" fill="#C4973D" fontFamily="JetBrains Mono" fontSize="14">
              13 cortes · mesma duração total
            </text>
          </g>
          {/* sentimento */}
          <g ref={dotsG} style={{ transformOrigin: '0 0' }} opacity="0">
            {dots.map((d, i) => (
              <g
                key={i}
                ref={(el) => {
                  dotRefs.current[i] = el
                }}
                className="a2-dot"
              >
                <circle r="3.2" />
                {i % 17 === 0 || i % 23 === 0 ? (
                  <text x="6" y="-6" fontFamily="JetBrains Mono" fontSize="11">
                    {d.v}
                  </text>
                ) : null}
              </g>
            ))}
          </g>
        </svg>
      </div>

      <svg className="a2-sightline" ref={sightSvg} aria-hidden="true">
        <path ref={sight} fill="none" stroke="#A6FF2D" strokeWidth="1.2" pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
      </svg>

      <div className="a2-copy" ref={copy}>
        <p className="kicker">{act2.kicker}</p>
        <p className="a2-intro" ref={intro}>
          {act2.intro}
        </p>
        <div className="a2-beats">
          {act2.beats.map((b, i) => (
            <p
              key={b.id}
              className="a2-beat"
              ref={(el) => {
                beats.current[i] = el
              }}
            >
              <span className="t-struct">{b.text}</span>
              <span className="note t-tech">{b.note}</span>
            </p>
          ))}
        </div>
      </div>
      <ol className="a2-index t-tech" aria-label="Princípios">
        {act2.beats.map((b, i) => (
          <li
            key={b.id}
            ref={(el) => {
              idx.current[i] = el
            }}
          >
            <b>{b.index}</b> {b.label}
          </li>
        ))}
      </ol>
    </SceneLayer>
  )
}
