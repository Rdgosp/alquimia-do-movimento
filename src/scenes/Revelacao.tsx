import { useRef } from 'react'
import { SceneLayer, useScene, setStyle } from '../continuity/useScene'
import { reveal } from '../content/content'
import { seg, smooth } from '../continuity/math'

/**
 * ATO VI — A REVELAÇÃO
 * Depois da maior intensidade, silêncio: a onda fica quase reta, quase nada se move.
 * Composição mínima: duas frases e um convite — a página era a demonstração.
 */
export function Revelacao() {
  const l1 = useRef<HTMLSpanElement>(null)
  const l2 = useRef<HTMLSpanElement>(null)
  const body = useRef<HTMLDivElement>(null)

  useScene('revelacao', (p) => {
    const fadeOut = 1 - smooth(seg(p, 0.92, 1.0))
    setStyle(l1.current, { opacity: smooth(seg(p, 0.12, 0.22)) * fadeOut })
    setStyle(l2.current, { opacity: smooth(seg(p, 0.26, 0.36)) * fadeOut })
    setStyle(body.current, { opacity: smooth(seg(p, 0.42, 0.52)) * fadeOut })
  })

  return (
    <SceneLayer id="revelacao" label="A revelação" z={2}>
      <div className="rv">
        <p className="kicker rv-kicker">{reveal.kicker}</p>
        <h2 className="rv-title">
          <span className="t-struct" ref={l1}>
            {reveal.line1}
          </span>
          <span className="rv-l2" ref={l2}>
            <span className="t-struct">{reveal.line2a} </span>
            <em className="t-expr acid">{reveal.line2b}</em>
          </span>
        </h2>
        <div className="rv-body" ref={body}>
          <p>{reveal.body}</p>
          <p className="t-expr rv-body2">{reveal.body2}</p>
        </div>
      </div>
    </SceneLayer>
  )
}
