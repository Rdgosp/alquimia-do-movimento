import { useEffect, useState } from 'react'
import { tour, type TourState } from './tour'
import { tourCopy } from '../content/content'

/** Controles da jornada guiada: pausar/continuar, próxima, sair — com progresso e tempo de leitura. */
export function TourBar() {
  const [s, setS] = useState<TourState>(tour.state)
  useEffect(() => tour.subscribe(setS), [])
  useEffect(() => {
    document.documentElement.classList.toggle('touring', s.active)
  }, [s.active])
  if (!s.active) return null
  const R = 9
  const C = 2 * Math.PI * R
  return (
    <div className={`tour-bar ${s.paused ? 'paused' : ''}`} role="region" aria-label="Controles da jornada guiada">
      <div className="tb-progress" aria-hidden="true">
        <div style={{ transform: `scaleX(${s.progress})` }} />
      </div>
      <div className="tb-row">
        <svg className="tb-ring" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r={R} className="bg" />
          <circle cx="12" cy="12" r={R} className="fg" strokeDasharray={C} strokeDashoffset={C * (1 - (s.phase === 'hold' ? s.hold : 0))} />
        </svg>
        <span className="tb-label" aria-live="polite">
          {s.paused && s.interrupted ? tourCopy.interrupted : s.label}
        </span>
        <button className="tb-btn main" onClick={() => (s.paused ? tour.resume() : tour.pause())} aria-label={s.paused ? tourCopy.resume : tourCopy.pause}>
          {s.paused ? `▶ ${tourCopy.resume}` : `❚❚ ${tourCopy.pause}`}
        </button>
        <button className="tb-btn" onClick={() => tour.next()}>
          {tourCopy.next} ⏭
        </button>
        <button className="tb-btn ghost" onClick={() => tour.stop()} aria-label={`${tourCopy.exit} da jornada guiada`}>
          ✕
        </button>
      </div>
    </div>
  )
}
