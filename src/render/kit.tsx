import type { CSSProperties } from 'react'
import { seg, easeOut } from '../continuity/math'

/** texto cinético: cada letra sobe de dentro de uma máscara, em cascata */
export function KText({ text, t, at, className = '', stagger = 0.022, dur = 0.45, style }: { text: string; t: number; at: number; className?: string; stagger?: number; dur?: number; style?: CSSProperties }) {
  let i = 0
  return (
    <span className={`kt ${className}`} style={style} aria-label={text}>
      {text.split(' ').map((word, wi) => (
        <span key={wi} className="kt-w">
          {[...word].map((ch) => {
            const k = easeOut(seg(t, at + i * stagger, at + i * stagger + dur))
            i++
            return (
              <span key={i} className="kt-c" style={{ transform: `translateY(${(1 - k) * 110}%) rotate(${(1 - k) * 8}deg)`, opacity: k }}>
                {ch}
              </span>
            )
          })}
        </span>
      ))}
    </span>
  )
}

/** posiciona um vídeo num instante exato e espera o quadro ficar pronto */
export const seekVideo = (el: HTMLVideoElement | null, time: number, max: number) =>
  new Promise<void>((res) => {
    if (!el) return res()
    const tt = Math.min(Math.max(time, 0), max)
    if (Math.abs(el.currentTime - tt) < 0.001) return res()
    const done = () => {
      el.removeEventListener('seeked', done)
      res()
    }
    el.addEventListener('seeked', done)
    el.currentTime = tt
  })

export const videoReady = (el: HTMLVideoElement | null) =>
  new Promise<void>((res) => {
    if (!el || el.readyState >= 2) return res()
    el.addEventListener('loadeddata', () => res(), { once: true })
  })

export const nextPaint = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))

/** a onda-assinatura do cartão final */
export function wavePath(t: number, n: number, amp = 14) {
  let d = ''
  for (let x = 0; x <= 1080; x += 12) {
    const y = 40 + Math.sin(x * 0.012 + t * 1.6 + n) * amp * (0.4 + 0.6 * Math.sin(x * 0.004 + t * 0.4)) + Math.sin(x * 0.031 - t * 2.2) * 5
    d += `${x === 0 ? 'M' : 'L'}${x} ${y.toFixed(1)} `
  }
  return d
}
