import { useRef } from 'react'
import { SceneLayer, useScene, setStyle } from '../continuity/useScene'
import { experiences, exp01Copy } from '../content/content'
import { seg, smooth, easeInOut, lerpRect, type Rect } from '../continuity/math'
import { T } from '../continuity/transitions'
import { windowStartRect } from '../continuity/handoffRects'
import { ExpCopy } from '../components/ExpCopy'
import { media } from '../content/media'
import { HybridFrame, type HybridHandle } from './HybridFrame'

const exp = experiences[0]
const OUT = T('exp01>exp02').range

/**
 * EXPERIÊNCIA 01 — TRANSFORMAR A REALIDADE
 * Começa em tela cheia (é o que a íris revelou). A onda varre o chroma e o cenário virtual aparece;
 * a luz do cenário passa a iluminar a pessoa; elementos digitais entram em profundidade.
 * Saída: a câmera recua e o quadro final encaixa na vitrine da fachada (cena 02).
 */
export function Exp01() {
  const frame = useRef<HTMLDivElement>(null)
  const hybrid = useRef<HybridHandle>(null)
  const copy = useRef<HTMLDivElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const hudA = useRef<HTMLDivElement>(null)
  const hudB = useRef<HTMLDivElement>(null)
  const tc = useRef<HTMLSpanElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const shop = useRef<HTMLDivElement>(null)
  const hud = useRef<HTMLDivElement>(null)

  useScene('exp01', (p, ctx) => {
    const vw = ctx.vw
    const vh = ctx.vh
    const full: Rect = { x: 0, y: 0, w: vw, h: vh }
    const b = box.current
    const layoutRect: Rect = b ? { x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight } : full
    const intro = easeInOut(seg(p, 0.03, 0.16))
    const out = easeInOut(seg(p, OUT[0], OUT[1]))
    let clip = lerpRect(full, layoutRect, intro)
    if (out > 0) {
      // recuo: o quadro assume a proporção da vitrine e para exatamente onde a cena 02 começa
      clip = lerpRect(clip, windowStartRect(vw, vh), out)
    }
    setStyle(frame.current, {
      // o quadro é recalculado (não recortado): termina com o mesmo enquadramento da vitrine
      left: `${clip.x}px`,
      top: `${clip.y}px`,
      width: `${clip.w}px`,
      height: `${clip.h}px`,
    })
    hybrid.current?.set({
      key: smooth(seg(p, 0.14, 0.46)),
      depth: smooth(seg(p, 0.32, 0.7)),
      relight: smooth(seg(p, 0.36, 0.62)),
      fx: smooth(seg(p, 0.5, 0.72)),
      time: ctx.staticMode ? 0 : ctx.time,
    })
    const keyed = seg(p, 0.3, 0.46)
    setStyle(hudA.current, { opacity: (1 - keyed) * (1 - out) })
    setStyle(hudB.current, { opacity: keyed * (1 - smooth(seg(out, 0, 0.3))) })
    const frames = Math.floor(p * 24 * 14)
    if (tc.current) tc.current.textContent = `00:00:${String(Math.floor(frames / 24)).padStart(2, '0')}:${String(frames % 24).padStart(2, '0')}`
    // o enquadramento do filme vira o enquadramento da vitrine: no recuo, o conteúdo se transforma
    // no interior da cafeteria (mesmo recorte da foto da cena 02), e o quadro pousa no vidro da loja
    setStyle(shop.current, { opacity: smooth(seg(out, 0.3, 0.85)) })
    setStyle(hud.current, { opacity: 1 - smooth(seg(out, 0, 0.5)) })
    setStyle(bar.current, { transform: `scaleX(${smooth(seg(p, 0.14, 0.7))})`, opacity: 1 - out })
    setStyle(copy.current, { '--o': (smooth(seg(p, 0.16, 0.3)) * (1 - smooth(seg(p, 0.76, 0.84)))).toFixed(3) })
  })

  return (
    <SceneLayer id="exp01" label={`Experiência ${exp.number}: ${exp.title}`} z={3}>
      <div className="exp-visual e1-box" ref={box} aria-hidden="true" />
      <div className="e1-frame" ref={frame}>
        <HybridFrame ref={hybrid} idPrefix="e1" video />
        <div className="e1-shop" ref={shop} aria-hidden="true" style={{ backgroundImage: `url(${media.facade})` }} />
        <div className="e1-hud" ref={hud} aria-hidden="true">
          <div className="e1-hud-row">
            <span className="rec">● REC</span>
            <span ref={tc} className="tc">00:00:00:00</span>
          </div>
          <div className="e1-hud-list" ref={hudA}>
            {exp01Copy.hudBefore.map((x) => (
              <span key={x}>{x}</span>
            ))}
          </div>
          <div className="e1-hud-list acid" ref={hudB}>
            {exp01Copy.hudAfter.map((x) => (
              <span key={x}>{x}</span>
            ))}
          </div>
          <div className="e1-progress">
            <div ref={bar} />
          </div>
          <span className="e1-placeholder">{exp01Copy.placeholder}</span>
        </div>
      </div>
      <ExpCopy ref={copy} exp={exp} />
    </SceneLayer>
  )
}
