import { controller } from '../continuity/controller'

/**
 * Gerenciador de vídeos: cada vídeo só toca quando sua cena está visível e quando a condição da cena permite
 * (ex.: depois que a onda revelou o "depois"). Fora disso, pausa — economiza bateria e decodificação.
 * Movimento reduzido: nenhum vídeo toca; fica o primeiro quadro (pôster), que é a própria foto.
 */
type Entry = { el: HTMLVideoElement; when: () => boolean }
const entries = new Set<Entry>()
let timer = 0

const reduced = () => controller.staticMode || window.matchMedia('(prefers-reduced-motion: reduce)').matches

function tick() {
  entries.forEach(({ el, when }) => {
    if (!el.isConnected) return
    const scene = el.closest('.scene')
    const visible = !scene || scene.classList.contains('is-visible')
    const should = visible && !document.hidden && !reduced() && when()
    if (should && el.paused && !el.ended) el.play().catch(() => {})
    else if (!should && !el.paused) el.pause()
  })
}

export function manageVideo(el: HTMLVideoElement | null, when: () => boolean = () => true) {
  if (!el) return () => {}
  el.muted = true
  el.playsInline = true
  const entry = { el, when }
  entries.add(entry)
  if (!timer) timer = window.setInterval(tick, 250)
  return () => {
    entries.delete(entry)
    el.pause()
  }
}
