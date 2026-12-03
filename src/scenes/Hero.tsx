import { useRef } from 'react'
import { SceneLayer, useScene, setStyle } from '../continuity/useScene'
import { hero, identity } from '../content/content'
import { seg, easeInOut, smooth, lerp } from '../continuity/math'
import { T } from '../continuity/transitions'
import { goToContact, goToScene } from '../components/bus'

const OUT = T('inicio>engenharia').range

/**
 * ATO I — O CONFLITO
 * Fileiras de "conteúdo igual" (o antagonista: a comunicação previsível) são apagadas pela passagem da onda.
 * "diferente." é a única palavra que não obedece ao alinhamento.
 * Saída causal: as frases colapsam sobre a linha da onda, que se contrai num ponto de luz.
 */
export function Hero() {
  const ghost = useRef<HTMLDivElement>(null)
  const l1 = useRef<HTMLSpanElement>(null)
  const l2 = useRef<HTMLSpanElement>(null)
  const diff = useRef<HTMLElement>(null)
  const id = useRef<HTMLDivElement>(null)
  const cta = useRef<HTMLDivElement>(null)
  const cue = useRef<HTMLDivElement>(null)
  const kick = useRef<HTMLParagraphElement>(null)

  useScene('inicio', (p, ctx) => {
    const sweep = smooth(seg(p, 0.02, 0.5))
    // a onda varre e apaga a repetição
    setStyle(ghost.current, { clipPath: `inset(0 0 0 ${sweep * 100}%)`, opacity: 1 - seg(p, 0.45, 0.6) })
    const c = easeInOut(seg(p, OUT[0], OUT[1] - 0.06))
    // ruptura de "diferente."
    const r = smooth(seg(p, 0.08, 0.45))
    const wob = ctx.staticMode ? 0 : Math.sin(ctx.time * 1.1) * 0.6
    setStyle(diff.current, {
      transform: `translate(${r * (ctx.mobile ? 2 : 4)}vw, ${lerp(0, ctx.mobile ? 1.5 : 3.2, r)}vh) rotate(${-4 * r + wob - 2}deg)`,
      textShadow: `0 0 ${20 + r * 40}px rgba(166,255,45,${0.15 + r * 0.25})`,
    })
    // colapso sobre a linha
    const collapse = (el: HTMLElement | null, delay: number, dy: number) => {
      const k = easeInOut(seg(c, delay, delay + 0.7))
      setStyle(el, {
        transform: `translateY(${k * dy}vh) scale(${1 + k * 0.25}, ${1 - k * 0.97})`,
        opacity: 1 - seg(k, 0.55, 1),
        filter: `blur(${k * 3}px)`,
      })
    }
    // as frases colapsam sobre a altura da linha de energia
    collapse(l1.current, 0, ctx.mobile ? 22 : 26)
    collapse(l2.current, 0.12, ctx.mobile ? 12 : 14)
    const out = seg(p, 0.45, 0.7)
    setStyle(id.current, { opacity: 1 - out, transform: `translateY(${out * 3}vh)` })
    setStyle(cta.current, { opacity: 1 - out, transform: `translateY(${out * 3}vh)` })
    setStyle(kick.current, { opacity: 1 - out })
    setStyle(cue.current, { opacity: 1 - seg(p, 0.02, 0.15) })
  })

  const rows = Array.from({ length: 5 })
  return (
    <SceneLayer id="inicio" label="Início — o conflito" z={3}>
      <div className="hero-ghost" ref={ghost} aria-hidden="true">{/* o antagonista: tudo igual */}
        {rows.map((_, i) => (
          <div key={i} className={`ghost-row ${i % 2 ? 'rev' : ''}`}>
            <span>{Array.from({ length: 8 }, () => hero.ghost).join(' · ')} · </span>
            <span>{Array.from({ length: 8 }, () => hero.ghost).join(' · ')} · </span>
          </div>
        ))}
      </div>

      <div className="hero-copy">
        <p className="kicker hero-kicker" ref={kick}>
          {hero.kicker}
        </p>
        <h1 className="hero-title">
          <span className="l1 t-struct" ref={l1}>
            {hero.line1}
          </span>
          <span className="l2 t-struct" ref={l2}>
            {hero.line2a}{' '}
            <em className="diff t-expr" ref={diff}>
              {hero.line2b}
            </em>
          </span>
        </h1>
      </div>

      <div className="hero-id" ref={id}>
        <div className="hero-name t-struct">{identity.name}</div>
        <div className="t-tech hero-role">
          {identity.role} · <span className="hero-tag">{identity.tagline}</span>
        </div>
        <p className="hero-offer">{hero.offer}</p>
      </div>

      <div className="hero-cta" ref={cta}>
        <button className="btn btn--acid" onClick={() => goToScene('exp01', 0.08)}>
          {hero.ctaPortfolio} <span className="arrow">→</span>
        </button>
        <button className="btn" onClick={() => goToContact()}>
          {hero.ctaContact}
        </button>
      </div>

      <div className="hero-cue t-tech" ref={cue} aria-hidden="true">
        <span className="cue-line" /> {hero.scrollCue} · 01 / 07
      </div>
    </SceneLayer>
  )
}
