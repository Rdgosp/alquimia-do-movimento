import { controller } from '../continuity/controller'

/**
 * DIREÇÃO DE SOM (opcional, nunca automática)
 * Síntese procedural com WebAudio — nenhum arquivo, nenhuma dependência:
 * - água/onda: ruído marrom num filtro passa-baixa cuja abertura segue a amplitude e o caos da onda;
 * - vibração grave: duas senoides em razão áurea, cujo volume segue a intensidade do mundo;
 * - silêncio: no Ato VI a onda quase para, e o som também.
 * Arquitetura pronta para trocar por stems gravados (ver docs/ASSETS.md, S-01…S-06).
 */
class SoundEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private filter: BiquadFilterNode | null = null
  private drone: GainNode | null = null
  private off: (() => void) | null = null
  volume = 0.5
  on = false

  async start() {
    if (!this.ctx) this.build()
    await this.ctx!.resume()
    this.on = true
    this.master!.gain.setTargetAtTime(this.volume * 0.6, this.ctx!.currentTime, 0.4)
  }
  stop() {
    if (!this.ctx || !this.master) return
    this.on = false
    this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.25)
    window.setTimeout(() => !this.on && this.ctx?.suspend(), 900)
  }
  setVolume(v: number) {
    this.volume = v
    if (this.on && this.ctx && this.master) this.master.gain.setTargetAtTime(v * 0.6, this.ctx.currentTime, 0.1)
  }

  private build() {
    const ctx = new AudioContext()
    this.ctx = ctx
    const master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)
    this.master = master

    // ruído marrom
    const len = ctx.sampleRate * 4
    const buf = ctx.createBuffer(1, len, ctx.sampleRate)
    const d = buf.getChannelData(0)
    let last = 0
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1
      last = (last + 0.02 * w) / 1.02
      d[i] = last * 3.2
    }
    const noise = ctx.createBufferSource()
    noise.buffer = buf
    noise.loop = true
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 400
    filter.Q.value = 0.7
    const ng = ctx.createGain()
    ng.gain.value = 0.55
    noise.connect(filter).connect(ng).connect(master)
    noise.start()
    this.filter = filter

    const drone = ctx.createGain()
    drone.gain.value = 0.0
    drone.connect(master)
    for (const f of [55, 55 * 1.618]) {
      const o = ctx.createOscillator()
      o.type = 'sine'
      o.frequency.value = f
      const g = ctx.createGain()
      g.gain.value = f === 55 ? 0.22 : 0.08
      o.connect(g).connect(drone)
      o.start()
    }
    this.drone = drone

    this.off = controller.onWorld((w) => {
      if (!this.on || !this.filter || !this.drone) return
      const t = ctx.currentTime
      // a onda abre o filtro; o silêncio do Ato VI fecha tudo
      this.filter.frequency.setTargetAtTime(180 + w.amp * 5200 + w.chaos * 1800 + w.harm * 60, t, 0.3)
      this.drone.gain.setTargetAtTime(Math.min(1, w.dim) * (0.4 + w.chaos * 0.6) * (w.amp > 0.01 ? 1 : 0.25), t, 0.5)
    })
  }

  dispose() {
    this.off?.()
    this.ctx?.close()
  }
}

export const sound = new SoundEngine()
