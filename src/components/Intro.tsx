import { useEffect, useRef, useState } from 'react'
import { identity, intro } from '../content/content'
import { tour, tourDuration } from './tour'

const KEY = 'am-intro-seen'

/**
 * TELA DE ABERTURA
 * Prepara o visitante: o que é esta página, como ela se comporta e duas formas de atravessá-la.
 * Aparece no início de cada sessão (quando a página abre no topo e sem link direto).
 */
export function Intro() {
  const [open, setOpen] = useState(() => !sessionStorage.getItem(KEY) && window.scrollY < 40 && !location.hash)
  const [leaving, setLeaving] = useState(false)
  const first = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    document.documentElement.classList.toggle('intro-open', open)
    if (open) first.current?.focus({ preventScroll: true })
  }, [open])

  const close = (mode: 'guided' | 'manual') => {
    sessionStorage.setItem(KEY, '1')
    setLeaving(true)
    window.setTimeout(() => {
      setOpen(false)
      setLeaving(false)
      if (mode === 'guided') tour.start(0)
    }, 650)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close('manual')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  if (!open) return null
  const minutes = Math.round((tourDuration() + 40) / 60)
  return (
    <div className={`intro ${leaving ? 'leaving' : ''}`} role="dialog" aria-modal="true" aria-labelledby="intro-title">
      <div className="intro-inner">
        <p className="intro-id t-tech">
          <span className="brass">{identity.name}</span> · {identity.role}
        </p>
        <p className="kicker">{intro.kicker}</p>
        <h1 id="intro-title" className="t-struct intro-title">
          {intro.title}
        </h1>
        <p className="intro-sub">{intro.sub}</p>

        <div className="intro-choices">
          <button ref={first} className="intro-choice primary" onClick={() => close('guided')}>
            <span className="ic-icon" aria-hidden="true">
              ▶
            </span>
            <span className="ic-txt">
              <b>{intro.guided.label}</b>
              <small>{intro.guided.hint.replace('2', String(Math.max(2, minutes)))}</small>
            </span>
          </button>
          <button className="intro-choice" onClick={() => close('manual')}>
            <span className="ic-icon" aria-hidden="true">
              ↓
            </span>
            <span className="ic-txt">
              <b>{intro.manual.label}</b>
              <small>{intro.manual.hint}</small>
            </span>
          </button>
        </div>

        <ul className="intro-keys t-tech" aria-label="Como navegar">
          {(window.matchMedia('(pointer: coarse)').matches ? intro.keysTouch : intro.keys).map((k) => (
            <li key={k}>{k}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}
