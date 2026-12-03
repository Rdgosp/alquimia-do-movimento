import { useEffect, useRef } from 'react'
import { SceneLayer, useScene, setStyle } from '../continuity/useScene'
import { experiences, fictionalBrand } from '../content/content'
import { seg, smooth, easeInOut, lerp, pulse, lerpRect, type Rect } from '../continuity/math'
import { T } from '../continuity/transitions'
import { ExpCopy } from '../components/ExpCopy'
import { windowStartRect, mascotRect } from '../continuity/handoffRects'
import { S_CURVE, BEAN_VIEWBOX } from './geometry'
import { media, videos } from '../content/media'
import { manageVideo } from '../components/videoManager'

const exp = experiences[1]
const OUT = T('exp02>exp03').range
const WALL_W = 1000
// proporções da foto da fachada (A-02); a vitrine é o retângulo de vidro da foto
const WALL_H = 664
const WIN = { x: 117.5, y: 189, w: 575, h: 381 }
const ANGLE = -24
/** posição do vapor na foto "depois" (crista da onda de café), em % da parede */
const STEAM = { left: 84, top: -15, width: 12 }

/**
 * EXPERIÊNCIA 02 — TRANSFORMAR ESPAÇOS (FOOH / motion sobre espaço real)
 * Começa colado na vitrine (onde o filme da cena 01 terminou) e recua revelando a fachada em perspectiva real (CSS 3D).
 * A análise de perspectiva aparece; então a onda atravessa a fachada e, por onde passa, revela a intervenção
 * FOOH: uma maré de café que sai do letreiro (Maré = onda). Saída: o vapor da crista vira o traço do personagem.
 */
export function Exp02() {
  const wall = useRef<HTMLDivElement>(null)
  const surface = useRef<HTMLDivElement>(null)
  const guides = useRef<HTMLDivElement>(null)
  const after = useRef<HTMLDivElement>(null)
  const afterVid = useRef<HTMLVideoElement>(null)
  const revealDone = useRef(false)
  useEffect(() => manageVideo(afterVid.current, () => revealDone.current), [])
  const front = useRef<HTMLDivElement>(null)
  const steam3d = useRef<SVGSVGElement>(null)
  const steamOverlay = useRef<SVGSVGElement>(null)
  const floor = useRef<HTMLDivElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const shade = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLDivElement>(null)

  useScene('exp02', (p, ctx) => {
    const { vw, vh, mobile } = ctx
    const wallH = vh * (mobile ? 0.34 : 0.58)
    const wallW = (wallH * WALL_W) / WALL_H
    const su = wallH / WALL_H
    const start = windowStartRect(vw, vh)
    const s0 = start.h / (WIN.h * su)
    const qx = (WIN.x + WIN.w / 2 - WALL_W / 2) * su
    const qy = (WIN.y + WIN.h / 2 - WALL_H / 2) * su
    const fx = (mobile ? 0.5 : 0.31) * vw - vw / 2
    const fy = (mobile ? 0.3 : 0.53) * vh - vh / 2

    const intro = easeInOut(seg(p, 0.02, 0.2))
    const out = easeInOut(seg(p, OUT[0], OUT[1]))
    const a = lerp(0, mobile ? -18 : ANGLE, intro)
    let s = lerp(s0, 1, intro)
    let tx = lerp(-s0 * qx, fx, intro)
    let ty = lerp(-s0 * qy, fy, intro)
    // saída: a câmera persegue o vapor
    s *= lerp(1, 1.9, out)
    tx = lerp(tx, fx - (mobile ? 40 : 140) * su * 1.9, out)
    ty = lerp(ty, fy + 380 * su * 1.2, out)

    setStyle(wall.current, {
      width: `${wallW}px`,
      height: `${wallH}px`,
      left: `${(vw - wallW) / 2}px`,
      top: `${(vh - wallH) / 2}px`,
      transform: `translate(${tx}px, ${ty}px) scale(${s}) rotateY(${a}deg)`,
      '--su': su.toFixed(4),
    })

    setStyle(guides.current, { opacity: pulse(p, 0.16, 0.42, 0.15), '--draw': smooth(seg(p, 0.16, 0.28)).toFixed(3) })

    // a onda revela a intervenção (antes → depois), da esquerda para a direita
    const k = easeInOut(seg(p, 0.3, 0.62))
    const F = -12 + k * 124
    const pts: string[] = []
    for (let y = 0; y <= 100; y += 10) pts.push(`${(F + Math.sin(y * 0.09 + k * 8) * 4).toFixed(2)}% ${y}%`)
    revealDone.current = k >= 0.999
    if (!revealDone.current && afterVid.current && afterVid.current.currentTime > 0) afterVid.current.currentTime = 0
    setStyle(afterVid.current, { opacity: revealDone.current ? 1 : 0 })
    setStyle(after.current, { clipPath: `polygon(0% 0%, ${pts.join(', ')}, 0% 100%)` })
    setStyle(front.current, { left: `${F}%`, opacity: k > 0.01 && k < 0.99 ? 1 : 0 })
    const t = ctx.staticMode ? 0 : ctx.time
    setStyle(steam3d.current, { opacity: smooth(seg(p, 0.6, 0.68)) * (1 - seg(out, 0, 0.12)), transform: `rotateY(${-a}deg) translateY(${Math.sin(t) * 3}px)` })
    setStyle(floor.current, { opacity: 0.35 + k * 0.65 })
    setStyle(label.current, { opacity: smooth(seg(p, 0.12, 0.2)) * (1 - out) })
    setStyle(copy.current, { '--o': (smooth(seg(p, 0.2, 0.34)) * (1 - smooth(seg(p, 0.78, 0.86)))).toFixed(3) })
    setStyle(shade.current, { opacity: out * 0.94 })

    // vapor → traço: o vapor sai do espaço 3D e assume o retângulo inicial do personagem (cena 03)
    const ov = steamOverlay.current
    if (ov) {
      if (out > 0 && steam3d.current) {
        const r3 = steam3d.current.getBoundingClientRect()
        const from: Rect = { x: r3.left, y: r3.top, w: r3.width, h: r3.height }
        const to = mascotRect(vw, vh, mobile)
        const k = easeInOut(seg(out, 0.1, 1))
        const r = lerpRect(from, to, k)
        setStyle(ov, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px`, opacity: smooth(seg(out, 0, 0.12)), '--k': k.toFixed(3) })
      } else setStyle(ov, { opacity: 0 })
    }
  })

  return (
    <SceneLayer id="exp02" label={`Experiência ${exp.number}: ${exp.title}`} z={2}>
      <div className="e2-space" aria-hidden="true">
        <div className="e2-wall" ref={wall}>
          <div className="e2-surface" ref={surface} style={{ backgroundImage: `url(${media.facade})` }} />
          <div ref={after} className="e2-after">
            <img src={media.facadeAfter} alt="" decoding="async" />
            <video ref={afterVid} src={videos.facadeAfter} poster={media.facadeAfter} muted loop playsInline preload="metadata" />
          </div>
          <div className="e2-front" ref={front} />
          <div className="e2-guides" ref={guides}>
            <i style={{ top: '0%' }} />
            <i style={{ top: '100%' }} />
            <i style={{ top: `${(WIN.y / WALL_H) * 100}%` }} />
            <i style={{ top: `${((WIN.y + WIN.h) / WALL_H) * 100}%` }} />
            <b className="t-tech">PF →</b>
            <em className="t-tech" style={{ top: `${(WIN.y / WALL_H) * 100}%` }}>
              horizonte · perspectiva de 2 pontos
            </em>
          </div>
          <svg className="e2-steam" ref={steam3d} viewBox={BEAN_VIEWBOX} style={{ left: `${STEAM.left}%`, top: `${STEAM.top}%`, width: `${STEAM.width}%` }}>
            <path d={S_CURVE} />
          </svg>
          <div className="e2-floor" ref={floor} />
        </div>
      </div>
      <div className="e2-shade" ref={shade} aria-hidden="true" />
      <svg className="e2-steam-overlay" ref={steamOverlay} viewBox={BEAN_VIEWBOX} aria-hidden="true">
        <path d={S_CURVE} pathLength={1} />
      </svg>
      <div className="e2-label t-tech" ref={label} aria-hidden="true">
        Imagens geradas com IA para demonstração · {fictionalBrand.note}
      </div>
      <ExpCopy ref={copy} exp={exp} />
    </SceneLayer>
  )
}
