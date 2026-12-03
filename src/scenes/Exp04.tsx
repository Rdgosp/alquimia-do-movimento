import { useMemo, useRef } from 'react'
import { SceneLayer, useScene, setStyle } from '../continuity/useScene'
import { experiences, exp04Formats } from '../content/content'
import { seg, smooth, easeInOut, lerp, lerpRect, pulse, type Rect } from '../continuity/math'
import { T } from '../continuity/transitions'
import { ExpCopy } from '../components/ExpCopy'
import { media } from '../content/media'
import { FormatCard } from './FormatCard'
import { frameRect, phoneScreenRect } from '../continuity/handoffRects'

const exp = experiences[3]
const OUT = T('exp04>exp05').range
const N = 7
const CENTER = 3

const LAYOUT_D: Record<string, [number, number, number, number]> = {
  film: [0, 0, 580, 326],
  vertical: [610, 0, 220, 391],
  story: [860, 0, 140, 175],
  post: [0, 356, 210, 210],
  carousel: [240, 356, 200, 250],
  banner: [470, 420, 530, 166],
}
const LAYOUT_M: Record<string, [number, number, number, number]> = {
  film: [0, 0, 1000, 562],
  vertical: [0, 600, 280, 498],
  post: [310, 600, 330, 330],
  carousel: [670, 600, 330, 412],
  banner: [310, 960, 340, 106],
  story: [670, 1040, 0, 0],
}

/**
 * EXPERIÊNCIA 04 — COMUNICAÇÃO NA VELOCIDADE DAS IDEIAS
 * Começa colada no fotograma do personagem. A câmera recua: é um quadro de uma timeline.
 * O cabeçote percorre a montagem; os materiais se reorganizam e se desdobram em peças coerentes
 * (filme, vertical, post, carrossel, anúncio, banner). Saída: a peça vertical vai até a tela do celular.
 */
export function Exp04() {
  const cam = useRef<HTMLDivElement>(null)
  const frames = useRef<(HTMLDivElement | null)[]>([])
  const head = useRef<HTMLDivElement>(null)
  const tc = useRef<HTMLSpanElement>(null)
  const tracks = useRef<HTMLDivElement>(null)
  const cards = useRef<(HTMLDivElement | null)[]>([])
  const copy = useRef<HTMLDivElement>(null)
  const wavePath = useMemo(() => {
    let d = 'M 0 50'
    for (let x = 0; x <= 1000; x += 5) {
      const y = 50 + Math.sin(x * 0.05) * 18 * Math.sin(x * 0.006) + Math.sin(x * 0.23) * 10 * Math.abs(Math.sin(x * 0.011))
      d += ` L ${x} ${y.toFixed(1)}`
    }
    return d
  }, [])

  useScene('exp04', (p, ctx) => {
    const { vw, vh, mobile } = ctx
    const F = frameRect(vw, vh, mobile)
    const fh = vh * (mobile ? 0.1 : 0.13)
    const fw = fh * (F.w / F.h)
    const gap = fw * 0.1
    const cx = F.x + F.w / 2
    const cyS = mobile ? vh * 0.22 : vh * 0.36
    const stripX = cx - (N * fw + (N - 1) * gap) / 2 + 0 // primeiro quadro
    const frameAt = (i: number): Rect => ({ x: stripX + i * (fw + gap), y: cyS - fh / 2, w: fw, h: fh })

    // recuo de câmera: z0 faz o quadro central coincidir com a moldura da cena 03
    const z0 = F.h / fh
    const pull = easeInOut(seg(p, 0.02, 0.2))
    const z = lerp(z0, 1, pull)
    const c = frameAt(CENTER)
    const Fc = { x: F.x + F.w / 2, y: F.y + F.h / 2 }
    const Cc = { x: c.x + c.w / 2, y: c.y + c.h / 2 }
    const Tx = lerp(Fc.x - z0 * Cc.x, 0, pull)
    const Ty = lerp(Fc.y - z0 * Cc.y, 0, pull)
    const deliver = easeInOut(seg(p, 0.44, 0.74))
    setStyle(cam.current, { transform: `translate(${Tx}px, ${Ty}px) scale(${z})`, opacity: 1 - deliver * 0.75 })

    for (let i = 0; i < N; i++) {
      const r = frameAt(i)
      const lift = pulse(p, 0.34, 0.5, 0.3) * (i % 2 ? -1 : 1) * fh * 0.25
      setStyle(frames.current[i], { left: `${r.x}px`, top: `${r.y + lift}px`, width: `${r.w}px`, height: `${r.h}px` })
    }
    const total = N * fw + (N - 1) * gap
    setStyle(tracks.current, { left: `${stripX}px`, top: `${cyS + fh / 2 + 8}px`, width: `${total}px`, opacity: smooth(seg(p, 0.08, 0.18)) })
    const ph = seg(p, 0.16, 0.46)
    setStyle(head.current, { left: `${stripX + ph * total}px`, top: `${cyS - fh / 2 - 14}px`, height: `${fh + 120}px`, opacity: smooth(seg(p, 0.1, 0.16)) * (1 - deliver) })
    const fr = Math.floor(ph * 24 * 30)
    if (tc.current) tc.current.textContent = `01:00:${String(Math.floor(fr / 24)).padStart(2, '0')}:${String(fr % 24).padStart(2, '0')}`

    // grade de entregáveis
    const L = mobile ? LAYOUT_M : LAYOUT_D
    const UW = 1000
    const UH = mobile ? 1110 : 620
    const region = mobile
      ? { x: 18, y: vh * 0.09, w: vw - 36, h: vh * 0.46 }
      : { x: vw * 0.05, y: vh * 0.14, w: vw * 0.56, h: vh * 0.76 }
    const sc = Math.min(region.w / UW, region.h / UH)
    const ox = region.x + (region.w - UW * sc) / 2
    const oy = region.y + (region.h - UH * sc) / 2
    const out = easeInOut(seg(p, OUT[0], OUT[1]))
    const phone = phoneScreenRect(vw, vh, mobile)
    exp04Formats.forEach((f, i) => {
      const el = cards.current[i]
      if (!el) return
      const [x, y, w, h] = L[f.id]
      const target: Rect = { x: ox + x * sc, y: oy + y * sc, w: w * sc, h: h * sc }
      const src = frameAt(Math.min(N - 1, i + 0.5 > N ? N - 1 : i))
      const srcScreen: Rect = { x: src.x, y: src.y, w: src.w, h: src.h }
      const k = easeInOut(seg(p, 0.46 + i * 0.03, 0.66 + i * 0.03))
      let r = lerpRect(srcScreen, target, k)
      let op = smooth(seg(p, 0.45 + i * 0.03, 0.5 + i * 0.03))
      if (f.id === 'vertical') r = lerpRect(r, phone, out)
      else if (out > 0) {
        const dx = target.x + target.w / 2 - vw / 2
        const dy = target.y + target.h / 2 - vh / 2
        r = { ...r, x: r.x + dx * out * 0.6, y: r.y + dy * out * 0.6 }
        op *= 1 - out
      }
      if (w === 0) op = 0
      setStyle(el, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px`, opacity: op, '--fs': (r.h / 100).toFixed(3) })
    })
    setStyle(copy.current, { '--o': (smooth(seg(p, 0.18, 0.3)) * (1 - smooth(seg(p, 0.78, 0.86)))).toFixed(3) })
  })

  const poses = [0, 1, 0.5, 0, -0.5, 1, 0]
  return (
    <SceneLayer id="exp04" label={`Experiência ${exp.number}: ${exp.title}`} z={2}>
      <div className="e4-cam" ref={cam} aria-hidden="true">
        {Array.from({ length: N }, (_, i) => (
          <div
            key={i}
            className={`film-frame e4-frame v${i % 3}`}
            ref={(el) => {
              frames.current[i] = el
            }}
          >
            <div className="e4-frame-m" style={{ transform: `translateX(${(i - CENTER) * 6}%) scale(${i === CENTER ? 1 : 0.8 + (i % 2) * 0.15})` }}>
              <img className="render-fit" src={media.grao} alt="" decoding="async" style={i === CENTER ? undefined : { transform: `translateX(-46%) rotate(${poses[i] * 8}deg)` }} />
            </div>
            <span className="e4-fn t-tech">{String(i + 1).padStart(3, '0')}</span>
          </div>
        ))}
        <div className="e4-tracks t-tech" ref={tracks}>
          <div className="e4-track">
            <b>V2</b>
            <i style={{ left: '8%', width: '22%' }}>título</i>
            <i style={{ left: '46%', width: '14%' }}>cta</i>
            <i style={{ left: '74%', width: '20%' }}>lettering</i>
          </div>
          <div className="e4-track">
            <b>V1</b>
            <i style={{ left: '0%', width: '30%' }} />
            <i style={{ left: '31%', width: '18%' }} />
            <i style={{ left: '50%', width: '27%' }} />
            <i style={{ left: '78%', width: '22%' }} />
          </div>
          <div className="e4-track e4-audio">
            <b>A1</b>
            <svg viewBox="0 0 1000 100" preserveAspectRatio="none">
              <path d={wavePath} />
            </svg>
          </div>
        </div>
        <div className="e4-head" ref={head}>
          <span ref={tc} className="t-tech">
            01:00:00:00
          </span>
        </div>
      </div>
      {exp04Formats.map((f, i) => (
        <div
          key={f.id}
          className="e4-card"
          ref={(el) => {
            cards.current[i] = el
          }}
          aria-hidden="true"
        >
          <FormatCard kind={f.id} label={f.label} />
        </div>
      ))}
      <ExpCopy ref={copy} exp={exp} />
    </SceneLayer>
  )
}
