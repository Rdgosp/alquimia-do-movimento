import { forwardRef, useImperativeHandle, useRef } from 'react'
import { useEffect } from 'react'
import { media, videos } from '../content/media'
import { manageVideo } from '../components/videoManager'

/**
 * A-01 — Composição híbrida.
 * Duas tomadas idênticas no enquadramento: a captação em chroma (antes) e a mesma cena com cenário virtual
 * e luz integrada (depois). Uma frente de onda recorta o "antes" e revela o "depois" — o processo, não um
 * antes/depois lado a lado. Imagens geradas com IA para demonstração (pessoa e cenário fictícios).
 * O SVG usa preserveAspectRatio="slice": a mesma composição funciona em qualquer proporção de quadro.
 */
export type HybridHandle = { set: (s: HybridState) => void }
export type HybridState = { key: number; depth: number; relight: number; fx: number; time: number }

const PARTICLES = Array.from({ length: 16 }, (_, i) => {
  const a = i * 2.39996
  const r = 160 + ((i * 53) % 260)
  return { x: 800 + Math.cos(a) * r * 1.6, y: 470 + Math.sin(a) * r * 0.8, z: (i % 3) + 1, s: 2 + (i % 4) * 1.5, ring: i % 5 === 0 }
})
// imagens 16:9 cobrindo o viewBox 1600×1000
const IMG = { x: -89, y: 0, w: 1778, h: 1000 }
const VSTYLE = { width: '100%', height: '100%', objectFit: 'cover' as const, display: 'block' }

export const HybridFrame = forwardRef<HybridHandle, { initial?: HybridState; idPrefix: string; video?: boolean }>(function HybridFrame({ initial, idPrefix, video = false }, ref) {
  const keyPath = useRef<SVGPathElement>(null)
  const front = useRef<SVGPathElement>(null)
  const after = useRef<SVGImageElement>(null)
  const fx = useRef<SVGGElement>(null)
  const parts = useRef<(SVGElement | null)[]>([])
  const vAfter = useRef<HTMLVideoElement>(null)
  const vBefore = useRef<HTMLVideoElement>(null)
  const afterWrap = useRef<SVGForeignObjectElement>(null)
  // dois vídeos com o MESMO movimento (o chroma é uma edição do plano final): tocam juntos, em sincronia,
  // e a onda só troca o fundo — continuidade natural, sem pulo da pessoa
  useEffect(() => {
    if (!video) return
    const a = manageVideo(vAfter.current)
    const b = manageVideo(vBefore.current)
    return () => {
      a()
      b()
    }
  }, [video])

  const apply = (s: HybridState) => {
    // a onda provoca o acontecimento: sua frente remove o chroma
    const F = -160 + s.key * 1960
    let d = `M ${F} -10`
    let edge = ''
    for (let y = -10; y <= 1010; y += 60) {
      const x = F + Math.sin(y * 0.011 + s.key * 9) * 46 + Math.sin(y * 0.031) * 14
      d += ` L ${x.toFixed(1)} ${y}`
      edge += `${edge ? ' L' : 'M'} ${x.toFixed(1)} ${y}`
    }
    d += ' L 1700 1010 L 1700 -10 Z'
    keyPath.current?.setAttribute('d', d)
    front.current?.setAttribute('d', edge)
    if (front.current) front.current.style.opacity = String(s.key > 0.01 && s.key < 0.99 ? 1 : 0)
    const va = vAfter.current
    const vb = vBefore.current
    if (va && vb && !va.paused && Math.abs(vb.currentTime - va.currentTime) > 0.08) vb.currentTime = va.currentTime
    if (afterWrap.current) afterWrap.current.style.transform = `scale(${1 + s.depth * 0.06})`
    if (after.current) {
      // profundidade: a câmera avança levemente no cenário; a luz ganha cor ao integrar
      after.current.style.transform = `scale(${1 + s.depth * 0.06})`
      after.current.style.filter = `saturate(${0.65 + 0.35 * s.relight}) brightness(${0.85 + 0.15 * s.relight})`
    }
    if (fx.current) fx.current.style.opacity = String(s.fx * 0.75)
    parts.current.forEach((el, i) => {
      if (!el) return
      const p = PARTICLES[i]
      const fl = Math.sin(s.time * 0.6 + i) * 8
      el.style.transform = `translate(${(p.x - 800) * (0.3 + 0.7 * s.fx) + 800 - s.depth * p.z * 18}px, ${p.y + fl - (1 - s.fx) * 40}px)`
    })
  }
  useImperativeHandle(ref, () => ({ set: apply }))

  const g = idPrefix
  return (
    <svg
      className="hybrid"
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
      ref={(el) => {
        if (el && initial) requestAnimationFrame(() => apply(initial))
      }}
    >
      <defs>
        <clipPath id={`${g}-key`}>
          <path ref={keyPath} d="M -10 -10 L 1700 -10 L 1700 1010 L -10 1010 Z" />
        </clipPath>
      </defs>
      {/* DEPOIS — cenário virtual + luz integrada */}
      <image ref={after} href={media.composite} x={IMG.x} y={IMG.y} width={IMG.w} height={IMG.h} preserveAspectRatio="xMidYMid slice" style={{ transformOrigin: '800px 420px' }} />
      {video && (
        <foreignObject ref={afterWrap} x={IMG.x} y={IMG.y} width={IMG.w} height={IMG.h} style={{ transformOrigin: '800px 420px' }}>
          <video ref={vAfter} src={videos.composite} poster={media.composite} muted loop playsInline preload="auto" style={VSTYLE} />
        </foreignObject>
      )}
      {/* ANTES — captação em chroma (mesmo movimento), recortada pela frente de onda */}
      <g clipPath={`url(#${g}-key)`}>
        <image href={media.chroma} x={IMG.x} y={IMG.y} width={IMG.w} height={IMG.h} preserveAspectRatio="xMidYMid slice" />
        {video && (
          <foreignObject x={IMG.x} y={IMG.y} width={IMG.w} height={IMG.h}>
            <video ref={vBefore} src={videos.chroma} poster={media.chroma} muted loop playsInline preload="auto" style={VSTYLE} />
          </foreignObject>
        )}
      </g>
      <path ref={front} fill="none" stroke="#A6FF2D" strokeWidth="3" opacity="0" style={{ filter: 'drop-shadow(0 0 8px rgba(166,255,45,.8))' }} />
      {/* elementos digitais em profundidade */}
      <g ref={fx} opacity="0">
        {PARTICLES.map((p, i) =>
          p.ring ? (
            <circle key={i} ref={(el) => void (parts.current[i] = el)} r={p.s * 5} fill="none" stroke="#C4973D" strokeWidth="1.5" />
          ) : (
            <circle key={i} ref={(el) => void (parts.current[i] = el)} r={p.s} fill={i % 2 ? '#A6FF2D' : '#E8E0D0'} opacity={0.35 + (p.z / 3) * 0.5} />
          ),
        )}
      </g>
    </svg>
  )
})
