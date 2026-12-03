import { controller } from '../continuity/controller'
import { easeInOut } from '../continuity/math'

/**
 * NAVEGAÇÃO GUIADA
 * A jornada avança sozinha: viaja entre "paradas" (pontos onde o conteúdo está legível) e espera um tempo
 * de leitura em cada uma. Usa a rolagem real da página — o controlador de continuidade cuida do resto,
 * então todas as transformações acontecem exatamente como na navegação manual.
 * Qualquer gesto do visitante (rolar, tocar, teclas de rolagem, clicar numa demonstração) pausa a jornada.
 */
export type Stop = { scene: string; at: number; hold: number; label?: string }

// tempos de leitura em segundos — ajuste aqui
export const STOPS: Stop[] = [
  { scene: 'inicio', at: 0.02, hold: 5, label: 'O conflito' },
  { scene: 'engenharia', at: 0.15, hold: 3, label: 'A engenharia do invisível' },
  { scene: 'engenharia', at: 0.33, hold: 3.5 },
  { scene: 'engenharia', at: 0.56, hold: 3.5 },
  { scene: 'engenharia', at: 0.8, hold: 3.5 },
  { scene: 'ruptura', at: 0.1, hold: 2.5, label: 'A ruptura' },
  { scene: 'ruptura', at: 0.3, hold: 3.5 },
  { scene: 'ruptura', at: 0.56, hold: 3 },
  { scene: 'ruptura', at: 0.73, hold: 3.5 },
  { scene: 'exp01', at: 0.62, hold: 7, label: '01 · Transformar a realidade' },
  { scene: 'exp02', at: 0.68, hold: 7, label: '02 · Transformar espaços' },
  { scene: 'exp03', at: 0.74, hold: 7, label: '03 · Dar vida a uma identidade' },
  { scene: 'exp04', at: 0.72, hold: 7, label: '04 · Na velocidade das ideias' },
  { scene: 'exp05', at: 0.36, hold: 7, label: '05 · Quando a comunicação responde' },
  { scene: 'exp06', at: 0.4, hold: 7, label: '06 · Quando o público entra na história' },
  { scene: 'trajetoria', at: 0.3, hold: 2.5, label: 'A trajetória' },
  { scene: 'trajetoria', at: 0.88, hold: 6 },
  { scene: 'revelacao', at: 0.3, hold: 3, label: 'A revelação' },
  { scene: 'revelacao', at: 0.66, hold: 5 },
  { scene: 'contato', at: 0, hold: 0, label: 'O próximo movimento' },
]

export const tourDuration = () => STOPS.reduce((a, s) => a + s.hold, 0)

export type TourState = {
  active: boolean
  paused: boolean
  interrupted: boolean
  index: number
  phase: 'travel' | 'hold'
  hold: number // 0..1 do tempo de leitura atual
  progress: number // 0..1 da jornada
  label: string
}

const NAV_KEYS = [' ', 'ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End']

class Tour {
  state: TourState = { active: false, paused: false, interrupted: false, index: 0, phase: 'hold', hold: 0, progress: 0, label: '' }
  private cbs = new Set<(s: TourState) => void>()
  private raf = 0
  private last = 0
  private from = 0
  private to = 0
  private travelDur = 1
  private t = 0

  subscribe(cb: (s: TourState) => void) {
    this.cbs.add(cb)
    cb(this.state)
    return () => void this.cbs.delete(cb)
  }
  private emit(patch: Partial<TourState>) {
    this.state = { ...this.state, ...patch }
    this.cbs.forEach((cb) => cb(this.state))
  }

  /** posição de rolagem de uma parada (funciona também no modo estático) */
  private y(stop: Stop) {
    if (stop.scene === 'contato') {
      const el = document.getElementById('contato')
      return el ? el.getBoundingClientRect().top + window.scrollY : document.body.scrollHeight
    }
    if (controller.staticMode) {
      const el = document.querySelector<HTMLElement>(`[data-scene="${stop.scene}"]`)
      return el ? el.getBoundingClientRect().top + window.scrollY : 0
    }
    return controller.sceneStart(stop.scene, stop.at)
  }
  private labelFor(i: number) {
    for (let k = i; k >= 0; k--) if (STOPS[k].label) return STOPS[k].label!
    return ''
  }
  /** primeira parada à frente da posição atual */
  private nearest() {
    const i = STOPS.findIndex((s) => this.y(s) >= window.scrollY - 4)
    return i < 0 ? STOPS.length - 1 : i
  }

  start(fromIndex?: number) {
    this.listen(true)
    this.emit({ active: true, paused: false, interrupted: false })
    this.goto(fromIndex ?? this.nearest())
    cancelAnimationFrame(this.raf)
    this.last = performance.now()
    this.raf = requestAnimationFrame(this.tick)
  }
  stop() {
    cancelAnimationFrame(this.raf)
    this.listen(false)
    this.emit({ active: false, paused: false, interrupted: false })
  }
  pause(interrupted = false) {
    if (!this.state.active || this.state.paused) return
    this.emit({ paused: true, interrupted })
  }
  resume() {
    if (!this.state.active) return this.start()
    this.emit({ paused: false, interrupted: false })
    // retoma a partir de onde o visitante está agora
    this.goto(this.nearest())
    this.last = performance.now()
  }
  next() {
    if (!this.state.active) return
    const cur = this.state.index
    // se ainda está viajando até a parada atual, "próxima" é a seguinte
    const i = Math.min(STOPS.length - 1, cur + 1)
    this.emit({ paused: false, interrupted: false })
    this.goto(i)
  }

  private goto(i: number) {
    this.from = window.scrollY
    this.to = this.y(STOPS[i])
    const screens = Math.abs(this.to - this.from) / window.innerHeight
    const instant = controller.staticMode || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // ~1,1 s por tela: rápido o bastante para não cansar, lento o bastante para as transformações serem vistas
    this.travelDur = instant ? 0.01 : Math.min(6, Math.max(1.2, screens * 1.1))
    this.t = 0
    this.emit({ index: i, phase: 'travel', hold: 0, label: this.labelFor(i), progress: i / (STOPS.length - 1) })
  }

  private tick = (now: number) => {
    // tempo real (limitado a 0,5 s): a agenda de leitura se mantém mesmo com quedas de quadros
    const dt = Math.min(0.5, (now - this.last) / 1000)
    this.last = now
    if (this.state.active && !this.state.paused) {
      this.t += dt
      if (this.state.phase === 'travel') {
        const k = Math.min(1, this.t / this.travelDur)
        window.scrollTo({ top: this.from + (this.to - this.from) * easeInOut(k), behavior: 'instant' as ScrollBehavior })
        if (controller.staticMode) controller.snap()
        if (k >= 1) {
          this.t = 0
          const stop = STOPS[this.state.index]
          if (this.state.index === STOPS.length - 1) {
            this.stop()
            window.setTimeout(() => document.getElementById('contact-first')?.focus({ preventScroll: true }), 300)
            return
          }
          if (stop.hold <= 0) this.goto(this.state.index + 1)
          else this.emit({ phase: 'hold', hold: 0 })
        }
      } else {
        const h = Math.min(1, this.t / STOPS[this.state.index].hold)
        if (Math.abs(h - this.state.hold) > 0.01 || h >= 1) this.emit({ hold: h })
        if (h >= 1) this.goto(this.state.index + 1)
      }
    }
    this.raf = requestAnimationFrame(this.tick)
  }

  // gestos do visitante pausam a jornada — nunca brigamos com ele
  private onUser = (e: Event) => {
    if (!this.state.active || this.state.paused) return
    const tgt = e.target as HTMLElement | null
    if (tgt?.closest?.('.tour-bar')) return
    if (e.type === 'keydown') {
      const k = (e as KeyboardEvent).key
      const typing = tgt && /INPUT|TEXTAREA/.test(tgt.tagName)
      if (!typing && !NAV_KEYS.includes(k)) return
    }
    if (e.type === 'pointerdown' && !tgt?.closest('button, a, input, textarea, .e6-board, .e3-mascot')) return
    this.pause(true)
  }
  private listen(on: boolean) {
    const opts = { passive: true, capture: true }
    if (on) {
      window.addEventListener('wheel', this.onUser, opts)
      window.addEventListener('touchstart', this.onUser, opts)
      window.addEventListener('keydown', this.onUser, true)
      window.addEventListener('pointerdown', this.onUser, true)
    } else {
      window.removeEventListener('wheel', this.onUser, opts)
      window.removeEventListener('touchstart', this.onUser, opts)
      window.removeEventListener('keydown', this.onUser, true)
      window.removeEventListener('pointerdown', this.onUser, true)
    }
  }
}

export const tour = new Tour()
