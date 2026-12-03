import { useEffect, useRef, useState } from 'react'
import { SceneLayer, useScene, setStyle } from '../continuity/useScene'
import { experiences } from '../content/content'
import { seg, smooth, easeInOut, pulse } from '../continuity/math'
import { T } from '../continuity/transitions'
import { ExpCopy } from '../components/ExpCopy'
import { Mascot, type MascotHandle } from './Mascot'
import { mascotRect, frameRect } from '../continuity/handoffRects'
import { media } from '../content/media'

const exp = experiences[2]
const OUT = T('exp03>exp04').range
const STAGES = ['Traço', 'Estrutura', 'Volume', 'Matéria', 'Expressão', 'Render final']
const LINES = ['Oi! Eu sou o Grão.', 'Ei, isso faz cócegas.', 'Sou fictício, mas o seu pode ser real.', 'Mascotes lembram. Logos só aparecem.']

/**
 * EXPERIÊNCIA 03 — DAR VIDA A UMA IDENTIDADE
 * O vapor da cena 02 chega como uma curva em S: é o vinco de um grão de café.
 * O desenho ganha estrutura (proporção 1 : φ), volume, matéria, expressão e comportamento (olha para o cursor, reage ao toque).
 * Saída: a pose congela, surge a moldura de película — o personagem vira fotograma (cena 04).
 */
export function Exp03() {
  const wrap = useRef<HTMLButtonElement>(null)
  const m = useRef<MascotHandle>(null)
  const stages = useRef<(HTMLLIElement | null)[]>([])
  const stagesEl = useRef<HTMLOListElement>(null)
  const bubble = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const flash = useRef<HTMLDivElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const alive = useRef(0)
  const render = useRef<HTMLImageElement>(null)
  const svgWrap = useRef<HTMLDivElement>(null)
  const [hop, setHop] = useState(0)
  const [line, setLine] = useState(0)

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const el = wrap.current
      if (!el || alive.current < 0.5) return
      const r = el.getBoundingClientRect()
      const x = (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2)
      const y = (e.clientY - (r.top + r.height * 0.4)) / (window.innerHeight / 2)
      m.current?.look(Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y)))
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useScene('exp03', (p, ctx) => {
    const { vw, vh, mobile } = ctx
    const r = mascotRect(vw, vh, mobile)
    setStyle(wrap.current, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` })
    const out = easeInOut(seg(p, OUT[0], OUT[1]))
    // estágios distribuídos entre 0.04 e 0.62 do progresso
    const st = smooth(seg(p, 0.03, 0.64))
    alive.current = seg(p, 0.6, 0.66) * (1 - seg(p, OUT[0], OUT[0] + 0.02))
    m.current?.set(st, ctx.staticMode ? 0 : out > 0 ? 0 : ctx.time)
    // estágio final: o desenho vira o personagem renderizado (produção 3D)
    const fin = smooth(seg(p, 0.6, 0.68))
    setStyle(render.current, { opacity: fin })
    setStyle(svgWrap.current, { opacity: 1 - fin * 0.98 })
    const idx = fin > 0.5 ? 5 : Math.min(4, Math.floor(st * 5.2))
    stages.current.forEach((el, i) => {
      el?.classList.toggle('on', i < idx)
      el?.classList.toggle('now', i === idx)
    })
    setStyle(stagesEl.current, {
      left: mobile ? `${r.x + r.w + 4}px` : `${r.x + r.w + 30}px`,
      top: `${r.y + r.h * 0.12}px`,
      opacity: smooth(seg(p, 0.04, 0.1)) * (1 - seg(p, 0.7, 0.8)),
    })
    const b = pulse(p, 0.64, OUT[0], 0.1)
    setStyle(bubble.current, {
      left: `${r.x + r.w * (mobile ? 0.55 : 0.78)}px`,
      top: `${r.y - (mobile ? 30 : 10)}px`,
      opacity: b,
      transform: `scale(${0.85 + b * 0.15}) translateY(-100%)`,
    })
    const fr = frameRect(vw, vh, mobile)
    const f = smooth(seg(out, 0, 0.5))
    setStyle(frame.current, { left: `${fr.x}px`, top: `${fr.y}px`, width: `${fr.w}px`, height: `${fr.h}px`, opacity: f, clipPath: `inset(${(1 - f) * 50}% 0 ${(1 - f) * 50}% 0)` })
    setStyle(flash.current, { opacity: pulse(out, 0.4, 0.75, 0.3) * 0.12 })
    setStyle(copy.current, { '--o': (smooth(seg(p, 0.12, 0.26)) * (1 - smooth(seg(p, 0.8, 0.88)))).toFixed(3) })
  })

  return (
    <SceneLayer id="exp03" label={`Experiência ${exp.number}: ${exp.title}`} z={3}>
      <div className="film-frame e3-frame" ref={frame} aria-hidden="true" />
      <button
        className="e3-mascot"
        ref={wrap}
        aria-label="Grão, o mascote. Toque para ele reagir."
        onClick={() => {
          m.current?.react()
          setHop((h) => h + 1)
          setLine((l) => (l + 1) % LINES.length)
        }}
      >
        <div className="e3-svg" ref={svgWrap}>
          <Mascot ref={m} id="e3m" />
        </div>
        <img key={hop} ref={render} className={`render-fit ${hop ? 'hop' : ''}`} src={media.grao} alt="" decoding="async" style={{ opacity: 0 }} />
      </button>
      <div className="e3-bubble" ref={bubble} aria-live="polite">
        {LINES[line]}
        <small>toque nele</small>
      </div>
      <ol className="e3-stages t-tech" ref={stagesEl} aria-label="Etapas de criação do personagem">
        {STAGES.map((s, i) => (
          <li
            key={s}
            ref={(el) => {
              stages.current[i] = el
            }}
          >
            <b>0{i + 1}</b> {s}
          </li>
        ))}
      </ol>
      <div className="e3-flash" ref={flash} aria-hidden="true" />
      <ExpCopy ref={copy} exp={exp} />
    </SceneLayer>
  )
}
