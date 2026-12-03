import { useEffect, useRef, useState } from 'react'
import { controller } from './continuity/controller'
import { SCENES } from './continuity/scenes'
import { WorldCanvas } from './world/WorldCanvas'
import { Chrome } from './components/Chrome'
import { Contact } from './components/Contact'
import { Intro } from './components/Intro'
import { TourBar } from './components/TourBar'
import { Hero } from './scenes/Hero'
import { Engenharia } from './scenes/Engenharia'
import { Ruptura } from './scenes/Ruptura'
import { Exp01 } from './scenes/Exp01'
import { Exp02 } from './scenes/Exp02'
import { Exp03 } from './scenes/Exp03'
import { Exp04 } from './scenes/Exp04'
import { Exp05 } from './scenes/Exp05'
import { Exp06 } from './scenes/Exp06'
import { Trajetoria } from './scenes/Trajetoria'
import { Revelacao } from './scenes/Revelacao'

const STORE = 'am-static'

export default function App() {
  const track = useRef<HTMLDivElement>(null)
  const [mobile, setMobile] = useState(() => window.innerWidth < 820)
  const [staticMode, setStaticMode] = useState(() => {
    const saved = localStorage.getItem(STORE)
    if (saved !== null) return saved === '1'
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => controller.mount(track.current!), [])
  useEffect(() => {
    controller.setStatic(staticMode)
    localStorage.setItem(STORE, staticMode ? '1' : '0')
  }, [staticMode])
  useEffect(() => {
    const on = () => setMobile(window.innerWidth < 820)
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  // deep link: #contato etc.
  useEffect(() => {
    const h = location.hash.slice(1)
    if (h) window.setTimeout(() => document.getElementById(h)?.scrollIntoView(), 300)
  }, [])

  return (
    <>
      <WorldCanvas />
      <div id="cut" aria-hidden="true" />
      <Chrome staticMode={staticMode} setStaticMode={setStaticMode} />
      <main>
        <div className="track" ref={track}>
          <div className="stage">
            <Hero />
            <Engenharia />
            <Ruptura />
            <Exp01 />
            <Exp02 />
            <Exp03 />
            <Exp04 />
            <Exp05 />
            <Exp06 />
            <Trajetoria />
            <Revelacao />
          </div>
          <div className="spacers" aria-hidden="true">
            {SCENES.map((s) => (
              <div key={s.id} id={`cena-${s.id}`} className="spacer" data-spacer={s.id} style={{ height: `${mobile ? s.lenMobile : s.len}vh` }} />
            ))}
            <div className="spacer-end" />
          </div>
        </div>
        <Contact />
      </main>
      <TourBar />
      <Intro />
    </>
  )
}
