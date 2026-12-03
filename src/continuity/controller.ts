import { SCENES, type SceneDef } from './scenes'
import { WORLD_KEYS, DEFAULT_WORLD, STATIC_WORLD, type WorldState, type WorldKey } from '../world/worldStates'
import { clamp, smooth, lerp, type Rect } from './math'

export type FrameCtx = {
  vw: number
  vh: number
  mobile: boolean
  time: number
  /** progresso bruto (não limitado) — permite pré e pós-roll */
  raw: number
  staticMode: boolean
}
export type SceneCb = (p: number, ctx: FrameCtx) => void

type SceneRuntime = {
  def: SceneDef
  start: number
  len: number
  raw: number
  last: number
  visible: boolean
  cbs: Set<SceneCb>
  layer?: HTMLElement
}

type HudInfo = { act: string; label: string; global: number; sceneId: string }

/**
 * CONTROLADOR DE CONTINUIDADE
 * - A rolagem nativa é a timeline (sem scroll hijacking).
 * - Uma posição suavizada (inércia) alimenta as cenas, para dar peso ao movimento.
 * - Cada cena recebe seu progresso local; o estado do mundo (WebGL) é interpolado entre keyframes.
 * - Tudo é função da posição: rolagem inversa, navegação direta, recarga em qualquer ponto e resize funcionam
 *   por construção.
 */
class ContinuityController {
  scenes = new Map<string, SceneRuntime>()
  order: SceneRuntime[] = []
  world: WorldState = { ...DEFAULT_WORLD }
  private worldTarget: WorldState = { ...DEFAULT_WORLD }
  private worldCbs = new Set<(w: WorldState, ctx: FrameCtx) => void>()
  private hudCbs = new Set<(h: HudInfo) => void>()
  private handoffs = new Map<string, HTMLElement>()
  private keyPx: { px: number; key: WorldKey; full: WorldState }[] = []
  private track: HTMLElement | null = null
  private trackTop = 0
  private trackLen = 0
  private y = 0
  private ySmooth = 0
  private raf = 0
  private lastT = 0
  private force = true
  private lastHud = ''
  vw = 1
  vh = 1
  mobile = false
  staticMode = false

  constructor() {
    for (const def of SCENES) {
      const rt: SceneRuntime = { def, start: 0, len: 1, raw: -1, last: NaN, visible: false, cbs: new Set() }
      this.scenes.set(def.id, rt)
      this.order.push(rt)
    }
  }

  mount(track: HTMLElement) {
    this.track = track
    this.measure()
    this.y = this.ySmooth = window.scrollY
    window.addEventListener('resize', this.onResize, { passive: true })
    window.addEventListener('scroll', this.onScroll, { passive: true })
    const ro = new ResizeObserver(this.onResize)
    ro.observe(document.body)
    this.lastT = performance.now()
    this.raf = requestAnimationFrame(this.tick)
    return () => {
      cancelAnimationFrame(this.raf)
      window.removeEventListener('resize', this.onResize)
      window.removeEventListener('scroll', this.onScroll)
      ro.disconnect()
    }
  }

  setStatic(v: boolean) {
    this.staticMode = v
    document.documentElement.classList.toggle('static-mode', v)
    requestAnimationFrame(() => {
      this.measure()
      this.force = true
    })
  }

  /** corta seco para a posição atual (navegação direta, inspeção) */
  snap() {
    this.y = this.ySmooth = window.scrollY
    this.force = true
  }

  registerLayer(id: string, el: HTMLElement | null) {
    const rt = this.scenes.get(id)
    if (rt && el) rt.layer = el
  }

  subscribe(id: string, cb: SceneCb) {
    const rt = this.scenes.get(id)
    if (!rt) throw new Error(`Cena desconhecida ${id}`)
    rt.cbs.add(cb)
    this.force = true
    return () => void rt.cbs.delete(cb)
  }
  onWorld(cb: (w: WorldState, ctx: FrameCtx) => void) {
    this.worldCbs.add(cb)
    return () => void this.worldCbs.delete(cb)
  }
  onHud(cb: (h: HudInfo) => void) {
    this.hudCbs.add(cb)
    return () => void this.hudCbs.delete(cb)
  }

  /** Objetos transferidos entre cenas: a cena de destino registra o alvo, a de origem mede. */
  registerHandoff(key: string, el: HTMLElement | null) {
    if (el) this.handoffs.set(key, el)
  }
  handoffRect(key: string): Rect | null {
    const el = this.handoffs.get(key)
    if (!el) return null
    const r = el.getBoundingClientRect()
    if (r.width === 0) return null
    return { x: r.left, y: r.top, w: r.width, h: r.height }
  }

  /** px de rolagem do início de uma cena (para navegação direta) */
  sceneStart(id: string, at = 0) {
    const rt = this.scenes.get(id)
    if (!rt) return 0
    return rt.start + at * rt.len
  }

  private onResize = () => {
    this.measure()
    this.force = true
  }
  private onScroll = () => {
    this.y = window.scrollY
  }

  private measure() {
    this.vw = window.innerWidth
    this.vh = window.innerHeight
    this.mobile = this.vw < 820
    if (!this.track) return
    const spacers = this.track.querySelectorAll<HTMLElement>('[data-spacer]')
    this.trackTop = this.track.getBoundingClientRect().top + window.scrollY
    spacers.forEach((sp) => {
      const rt = this.scenes.get(sp.dataset.spacer!)
      if (!rt) return
      rt.start = sp.offsetTop + this.trackTop
      // o pin dura (altura do espaçador) — o último frame da cena coincide com o início da próxima
      rt.len = Math.max(1, sp.offsetHeight)
    })
    this.trackLen = this.track.offsetHeight
    // cada keyframe é parcial: resolvemos o estado completo acumulando em ordem (fill-forward),
    // para que o resultado dependa só da posição — nunca do caminho percorrido.
    const sorted = WORLD_KEYS.map((key) => {
      const rt = this.scenes.get(key.scene)!
      return { px: rt.start + key.at * rt.len, key }
    }).sort((a, b) => a.px - b.px)
    let acc: WorldState = { ...DEFAULT_WORLD }
    this.keyPx = sorted.map((k) => {
      acc = { ...acc, ...k.key.state(this.mobile) }
      return { px: k.px, key: k.key, full: acc }
    })
  }

  private computeWorldTarget(y: number) {
    const keys = this.keyPx
    if (!keys.length) return
    let i = 0
    while (i < keys.length - 1 && keys[i + 1].px <= y) i++
    const a = keys[i]
    const b = keys[Math.min(i + 1, keys.length - 1)]
    const t = b.px === a.px ? 0 : smooth(clamp((y - a.px) / (b.px - a.px)))
    const out = this.worldTarget as Record<string, number>
    const sa = a.full as Record<string, number>
    const sb = b.full as Record<string, number>
    for (const k in DEFAULT_WORLD) out[k] = y <= a.px ? sa[k] : lerp(sa[k], sb[k], t)
  }

  private tick = (now: number) => {
    const dt = Math.min(0.1, (now - this.lastT) / 1000)
    this.lastT = now
    const time = now / 1000

    // inércia: a imagem segue a rolagem com peso; saltos grandes (navegação direta) cortam seco
    const diff = this.y - this.ySmooth
    if (Math.abs(diff) > this.vh * 2.5) this.ySmooth = this.y
    else this.ySmooth += diff * (1 - Math.exp(-dt * 9))
    if (Math.abs(this.y - this.ySmooth) < 0.05) this.ySmooth = this.y
    const y = this.ySmooth

    const baseCtx = { vw: this.vw, vh: this.vh, mobile: this.mobile, time, staticMode: this.staticMode }
    let current: SceneRuntime | null = null

    for (const rt of this.order) {
      const raw = this.staticMode ? rt.def.rest : (y - rt.start) / rt.len
      rt.raw = raw
      const visible = this.staticMode || (raw >= -rt.def.preRoll - 0.0001 && raw < 1 + rt.def.postRoll)
      if (visible !== rt.visible || this.force) {
        rt.visible = visible
        if (rt.layer) {
          rt.layer.classList.toggle('is-visible', visible)
          if (visible) rt.layer.removeAttribute('inert')
          else rt.layer.setAttribute('inert', '')
          rt.layer.setAttribute('aria-hidden', visible ? 'false' : 'true')
        }
      }
      if (raw >= 0 && raw < 1) current = rt
      if (!visible && !this.force) continue
      const p = clamp(raw)
      // cenas visíveis recebem todo frame (comportamentos vivos: respiração, olhar, ruído);
      // no modo estático, só quando algo muda (resize/entrada)
      if ((!this.staticMode && visible) || raw !== rt.last || this.force) {
        rt.last = raw
        const ctx: FrameCtx = { ...baseCtx, raw }
        rt.cbs.forEach((cb) => cb(p, ctx))
      }
    }

    // active layer marker (pointer events / foco apenas na cena principal)
    for (const rt of this.order) rt.layer?.classList.toggle('is-active', rt === current || this.staticMode)

    if (this.staticMode) Object.assign(this.worldTarget, STATIC_WORLD)
    else this.computeWorldTarget(y)
    const k = 1 - Math.exp(-dt * 5)
    const w = this.world as Record<string, number>
    const tg = this.worldTarget as Record<string, number>
    for (const key in tg) w[key] += (tg[key] - w[key]) * (this.force ? 1 : k)
    const wctx: FrameCtx = { ...baseCtx, raw: 0 }
    this.worldCbs.forEach((cb) => cb(this.world, wctx))

    const after = y - (this.trackTop + this.trackLen - this.vh)
    const hud: HudInfo = current
      ? { act: current.def.act, label: current.def.label, global: clamp((y - this.trackTop) / Math.max(1, this.trackLen)), sceneId: current.def.id }
      : after > 0
        ? { act: 'VII', label: 'O próximo movimento', global: 1, sceneId: 'contato' }
        : { act: 'I', label: 'O conflito', global: 0, sceneId: 'inicio' }
    const hk = hud.sceneId + Math.round(hud.global * 400)
    if (hk !== this.lastHud) {
      this.lastHud = hk
      this.hudCbs.forEach((cb) => cb(hud))
    }

    this.force = false
    this.raf = requestAnimationFrame(this.tick)
  }
}

export const controller = new ContinuityController()
