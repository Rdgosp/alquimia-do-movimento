import { useEffect, useRef, useState } from 'react'
import { nav, identity, experiences } from '../content/content'
import { controller } from '../continuity/controller'
import { sound } from '../audio/sound'
import { goToTarget, goToScene, goToContact } from './bus'
import { tour } from './tour'

/** Camada 06 — Interação: navegação objetiva, HUD da jornada, índice de soluções, som e movimento. */
export function Chrome({ staticMode, setStaticMode }: { staticMode: boolean; setStaticMode: (v: boolean) => void }) {
  const [open, setOpen] = useState(false)
  const [solutions, setSolutions] = useState(false)
  const [snd, setSnd] = useState(false)
  const [vol, setVol] = useState(0.5)
  const [hud, setHud] = useState({ act: 'I', label: 'O conflito', global: 0, sceneId: 'inicio' })
  const bar = useRef<HTMLDivElement>(null)
  const [touring, setTouring] = useState(false)
  useEffect(() => tour.subscribe((s) => setTouring(s.active)), [])
  const toggleTour = () => {
    setOpen(false)
    if (tour.state.active) tour.stop()
    else tour.start()
  }

  useEffect(
    () =>
      controller.onHud((h) => {
        setHud((prev) => (prev.sceneId === h.sceneId ? prev : h))
        if (bar.current) bar.current.style.transform = `scaleX(${h.global})`
      }),
    [],
  )
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        setSolutions(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const activeNav = (() => {
    const s = hud.sceneId
    if (s === 'inicio' || s === 'engenharia' || s === 'ruptura') return 'inicio'
    if (s.startsWith('exp')) return 'portfolio'
    if (s === 'trajetoria' || s === 'revelacao') return 'trajetoria'
    return 'contato'
  })()

  const go = (id: string, target: string) => {
    setOpen(false)
    if (id === 'solucoes') {
      setSolutions(true)
      return
    }
    goToTarget(target)
  }

  const toggleSound = async () => {
    if (snd) {
      sound.stop()
      setSnd(false)
    } else {
      await sound.start()
      setSnd(true)
    }
  }

  return (
    <>
      <a className="skip-link" href="#contato">
        Pular para o contato
      </a>
      <header className={`nav ${open ? 'open' : ''}`}>
        <button className="nav-brand" onClick={() => goToScene('inicio')} aria-label={`${identity.name} — início`}>
          <svg viewBox="0 0 64 32" aria-hidden="true">
            <path d="M2 20c6 0 8-12 14-12s8 16 14 16 8-20 14-20 8 10 18 10" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <span className="t-struct">{identity.name}</span>
        </button>
        <nav aria-label="Navegação principal">
          <ul className="nav-links">
            {nav.map((n) => (
              <li key={n.id}>
                <button className={`t-tech ${activeNav === n.id ? 'on' : ''}`} aria-current={activeNav === n.id ? 'location' : undefined} onClick={() => go(n.id, n.target)}>
                  {n.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="nav-tools">
          <button className={`nav-tour t-tech ${touring ? 'on' : ''}`} onClick={toggleTour} aria-pressed={touring}>
            {touring ? '■' : '▶'} <span className="nt-txt">{touring ? 'Parar jornada' : 'Jornada guiada'}</span>
          </button>
          <button className={`nav-sound t-tech ${snd ? 'on' : ''}`} onClick={toggleSound} aria-pressed={snd} aria-label={snd ? 'Desligar som' : 'Ligar som (opcional)'}>
            <span className="eq" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            {snd ? 'Som' : 'Som off'}
          </button>
          {snd && (
            <input
              className="nav-vol"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={vol}
              aria-label="Volume"
              onChange={(e) => {
                const v = Number(e.target.value)
                setVol(v)
                sound.setVolume(v)
              }}
            />
          )}
          <button className="btn btn--acid nav-cta" onClick={() => goToContact()}>
            Iniciar
          </button>
          <button className="nav-burger" aria-expanded={open} aria-controls="mobile-menu" aria-label="Menu" onClick={() => setOpen((o) => !o)}>
            <i />
            <i />
          </button>
        </div>
      </header>
      <div id="mobile-menu" className={`mmenu ${open ? 'open' : ''}`} hidden={!open}>
        <ul>
          {nav.map((n, i) => (
            <li key={n.id}>
              <button onClick={() => go(n.id, n.target)}>
                <span className="t-tech brass">0{i + 1}</span>
                <span className="t-struct">{n.label}</span>
              </button>
            </li>
          ))}
        </ul>
        <button className="btn btn--acid mm-tour" onClick={toggleTour}>
          {touring ? '■ Parar jornada guiada' : '▶ Assistir à jornada guiada'}
        </button>
        <button className="t-tech mm-motion" onClick={() => setStaticMode(!staticMode)}>
          {staticMode ? 'Ativar movimento' : 'Reduzir movimento'}
        </button>
      </div>

      <div className="hud t-tech" aria-hidden="true">
        <span className="hud-act">ATO {hud.act}</span>
        <span className="hud-label">{hud.label}</span>
        <div className="hud-bar">
          <div ref={bar} />
        </div>
      </div>
      <button className="motion-toggle t-tech" onClick={() => setStaticMode(!staticMode)} aria-pressed={staticMode}>
        {staticMode ? '◉ Movimento reduzido' : '○ Reduzir movimento'}
      </button>

      {solutions && (
        <div className="sol" role="dialog" aria-modal="true" aria-label="Soluções">
          <div className="sol-inner">
            <div className="sol-head">
              <p className="kicker">Soluções · acesso direto</p>
              <button className="btn btn--ghost" onClick={() => setSolutions(false)} autoFocus>
                Fechar ✕
              </button>
            </div>
            <ul className="sol-list">
              {experiences.map((e) => (
                <li key={e.id}>
                  <button
                    onClick={() => {
                      setSolutions(false)
                      goToScene(e.sceneId, 0.3)
                    }}
                  >
                    <span className="sol-num t-struct">{e.number}</span>
                    <span className="sol-txt">
                      <b className="t-struct">{e.title}</b>
                      <span className="t-tech brass">{e.discipline}</span>
                      <span className="sol-sum">{e.solutionSummary}</span>
                    </span>
                    <span className="t-tech sol-go">Ver demonstração →</span>
                  </button>
                </li>
              ))}
            </ul>
            <button
              className="btn btn--acid"
              onClick={() => {
                setSolutions(false)
                goToContact('ideia')
              }}
            >
              Tenho uma ideia diferente →
            </button>
          </div>
        </div>
      )}
    </>
  )
}
