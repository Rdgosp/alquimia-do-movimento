import { forwardRef, useImperativeHandle, useRef } from 'react'
import { S_CURVE, BEAN_VIEWBOX } from './geometry'
import { seg, smooth, lerp } from '../continuity/math'

/**
 * C-01 — "GRÃO", mascote da marca fictícia MARÉ (PLACEHOLDER VETORIAL).
 * O corpo é uma elipse 1 : φ (100 × 162); o vinco central é a mesma curva em S do vapor da cena 02.
 * Estágios: traço → estrutura → volume → matéria → expressão.
 */
export type MascotHandle = {
  set: (stage: number, time: number) => void
  look: (x: number, y: number) => void
  react: () => void
  el: () => SVGSVGElement | null
}
export type Expression = 'neutro' | 'feliz' | 'surpreso' | 'piscando'

export const Mascot = forwardRef<MascotHandle, { id: string; stage?: number; expression?: Expression; className?: string; pose?: number }>(function Mascot(
  { id, stage, expression = 'feliz', className = '', pose = 0 },
  ref,
) {
  const root = useRef<SVGSVGElement>(null)
  const q = (sel: string) => root.current?.querySelector<SVGElement>(sel)
  const lookV = useRef({ x: 0, y: 0 })
  const hop = useRef(0)

  const apply = (st: number, time: number) => {
    const r = root.current
    if (!r) return
    const sketch = smooth(seg(st, 0.05, 0.25))
    const struct = smooth(seg(st, 0.22, 0.42))
    const volume = smooth(seg(st, 0.4, 0.58))
    const matter = smooth(seg(st, 0.56, 0.74))
    const expr = smooth(seg(st, 0.72, 0.9))
    r.style.setProperty('--sketch', sketch.toFixed(3))
    r.style.setProperty('--struct', (struct * (1 - matter * 0.85)).toFixed(3))
    r.style.setProperty('--volume', volume.toFixed(3))
    r.style.setProperty('--matter', matter.toFixed(3))
    r.style.setProperty('--expr', expr.toFixed(3))
    r.style.setProperty('--limbs', smooth(seg(st, 0.3, 0.45)).toFixed(3))
    // comportamento: respiração, piscar, olhar, aceno
    const alive = expr
    const breathe = Math.sin(time * 2.1) * 0.012 * alive
    const h = hop.current
    hop.current = Math.max(0, h - 0.03)
    const jump = Math.sin(h * Math.PI) * 40
    const body = q('.m-body') as SVGGElement | null
    if (body) body.style.transform = `translateY(${-jump}px) scale(${1 - breathe}, ${1 + breathe})`
    const blink = alive > 0.5 && (time % 3.7 < 0.12 || h > 0.6) ? 0.1 : 1
    q('.m-eyes')?.style.setProperty('transform', `scaleY(${blink})`)
    const lx = lookV.current.x * 10 * alive
    const ly = lookV.current.y * 8 * alive
    q('.m-pupils')?.style.setProperty('transform', `translate(${lx}px, ${ly}px)`)
    const wave = Math.sin(time * 4) * 18 * alive
    q('.m-arm-r')?.style.setProperty('transform', `rotate(${wave - 10 + pose * 30}deg)`)
    q('.m-mouth')?.setAttribute('d', h > 0.2 ? 'M178 262 Q200 292 222 262 Q200 276 178 262' : 'M180 262 Q200 280 220 262')
  }

  useImperativeHandle(ref, () => ({
    set: apply,
    look: (x, y) => {
      lookV.current = { x: lerp(lookV.current.x, x, 0.2), y: lerp(lookV.current.y, y, 0.2) }
    },
    react: () => {
      hop.current = 1
    },
    el: () => root.current,
  }))

  const st = stage ?? 1
  const staticStyle =
    stage !== undefined
      ? ({ '--sketch': 1, '--struct': st >= 1 ? 0.15 : 1, '--volume': 1, '--matter': 1, '--expr': 1, '--limbs': 1 } as React.CSSProperties)
      : undefined
  const eyes = expression === 'piscando' ? 0.1 : expression === 'surpreso' ? 1.2 : 1
  return (
    <svg ref={root} viewBox={BEAN_VIEWBOX} className={`mascot ${className}`} style={staticStyle} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-vol`} cx="0.38" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#d9d3c6" />
          <stop offset="1" stopColor="#3a3835" />
        </radialGradient>
        <radialGradient id={`${id}-mat`} cx="0.36" cy="0.28" r="0.85">
          <stop offset="0" stopColor="#c98a52" />
          <stop offset="0.45" stopColor="#7a4a2a" />
          <stop offset="1" stopColor="#2a170c" />
        </radialGradient>
      </defs>
      {/* estrutura: eixos e proporção áurea */}
      <g className="m-struct">
        <line x1="200" y1="40" x2="200" y2="470" />
        <line x1="60" y1="250" x2="340" y2="250" />
        <rect x="100" y="88" width="200" height="324" />
        <circle cx="200" cy="250" r="100" />
        <circle cx="200" cy="188" r="62" />
        <text x="306" y="96">1 : φ</text>
        <text x="306" y="252">100</text>
        <text x="306" y="412">162</text>
      </g>
      <g className="m-body" style={{ transformOrigin: '200px 412px' }}>
        {/* membros */}
        <g className="m-limbs">
          <path d="M118 270 Q80 300 70 340" />
          <g className="m-arm-r" style={{ transformOrigin: '284px 262px' }}>
            <path d="M284 262 Q322 232 338 196" />
            <circle cx="340" cy="192" r="9" />
          </g>
          <path d="M170 404 L160 462" />
          <path d="M232 404 L242 462" />
          <ellipse cx="152" cy="466" rx="20" ry="8" />
          <ellipse cx="250" cy="466" rx="20" ry="8" />
          <circle cx="68" cy="344" r="9" />
        </g>
        <ellipse className="m-fill-vol" cx="200" cy="250" rx="100" ry="162" fill={`url(#${id}-vol)`} />
        <ellipse className="m-fill-mat" cx="200" cy="250" rx="100" ry="162" fill={`url(#${id}-mat)`} />
        <ellipse className="m-outline" cx="200" cy="250" rx="100" ry="162" pathLength={1} />
        <path className="m-crease" d={S_CURVE} pathLength={1} />
        <ellipse className="m-spec" cx="160" cy="160" rx="22" ry="40" transform="rotate(20 160 160)" />
        <g className="m-face">
          <g className="m-eyes" style={{ transformOrigin: '200px 214px', transform: `scaleY(${eyes})` }}>
            <ellipse cx="160" cy="214" rx="22" ry="26" fill="#E8E0D0" />
            <ellipse cx="240" cy="214" rx="22" ry="26" fill="#E8E0D0" />
            <g className="m-pupils">
              <circle cx="163" cy="218" r="10" fill="#0D0D0D" />
              <circle cx="243" cy="218" r="10" fill="#0D0D0D" />
              <circle cx="167" cy="213" r="3" fill="#E8E0D0" />
              <circle cx="247" cy="213" r="3" fill="#E8E0D0" />
            </g>
          </g>
          <path className="m-brow" d="M138 178 Q160 166 180 176" />
          <path className="m-brow" d="M220 176 Q240 166 262 178" />
          <path className="m-mouth" d={expression === 'surpreso' ? 'M188 266 Q200 290 212 266 Q200 256 188 266' : 'M180 262 Q200 280 220 262'} />
          <ellipse cx="136" cy="256" rx="12" ry="6" fill="#D9472B" opacity="0.35" />
          <ellipse cx="264" cy="256" rx="12" ry="6" fill="#D9472B" opacity="0.35" />
        </g>
      </g>
    </svg>
  )
})
