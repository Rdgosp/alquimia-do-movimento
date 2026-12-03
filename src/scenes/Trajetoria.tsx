import { useRef } from 'react'
import { SceneLayer, useScene, setStyle } from '../continuity/useScene'
import { trajectory } from '../content/content'
import { seg, smooth, pulse } from '../continuity/math'

const SUP = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷']

/**
 * ATO V — A TRAJETÓRIA
 * A onda do jogo volta simples (1 frequência). Cada fase da carreira soma um harmônico (f × φⁿ):
 * a complexidade da onda é literalmente a soma da experiência. Sem currículo extenso.
 */
export function Trajetoria() {
  const head = useRef<HTMLDivElement>(null)
  const items = useRef<(HTMLLIElement | null)[]>([])
  const brands = useRef<HTMLDivElement>(null)
  const count = useRef<HTMLSpanElement>(null)

  useScene('trajetoria', (p) => {
    setStyle(head.current, { opacity: smooth(seg(p, 0.02, 0.1)) * (1 - seg(p, 0.9, 0.98)) })
    // harmônicos: mesmo intervalo do keyframe do mundo (0.06 → 0.9)
    const h = seg(p, 0.06, 0.9) * 7 + 1
    items.current.forEach((el, i) => {
      const on = smooth(seg(h, i + 0.6, i + 1))
      setStyle(el, { opacity: 0.38 + on * 0.62, transform: `translateY(${(1 - on) * 14}px)` })
      el?.classList.toggle('on', on > 0.5)
    })
    if (count.current) count.current.textContent = `${Math.min(8, Math.floor(h + 0.4))} / 8 frequências`
    setStyle(brands.current, { opacity: pulse(p, 0.55, 1.02, 0.08) })
  })

  return (
    <SceneLayer id="trajetoria" label="Trajetória" z={2}>
      <div className="tr-head" ref={head}>
        <p className="kicker">{trajectory.kicker}</p>
        <h2 className="t-struct tr-title">{trajectory.title}</h2>
        <p className="tr-intro t-expr">{trajectory.intro}</p>
        <span className="t-tech brass" ref={count} />
      </div>
      <ol className="tr-list">
        {trajectory.chapters.map((c, i) => (
          <li
            key={c.id}
            ref={(el) => {
              items.current[i] = el
            }}
          >
            <span className="t-tech brass">f × φ{SUP[i]}</span>
            <b className="t-struct">{c.label}</b>
            <span className="tr-text">{c.text}</span>
          </li>
        ))}
      </ol>
      <div className="tr-brands" ref={brands}>
        <p className="t-tech brass">{trajectory.brandsTitle}</p>
        {trajectory.brands.length ? (
          <ul>
            {trajectory.brands.map((b) => (
              <li key={b.name}>
                {b.name}
                {b.relation === 'via' && b.via ? <small> · via {b.via}</small> : null}
              </li>
            ))}
          </ul>
        ) : (
          <div className="tr-slots">
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i} className="tr-slot" aria-hidden="true" />
            ))}
            <p className="tr-empty">{trajectory.brandsEmpty}</p>
          </div>
        )}
      </div>
    </SceneLayer>
  )
}
