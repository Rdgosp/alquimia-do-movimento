import type { NeedId } from '../content/content'
import { controller } from '../continuity/controller'

/** Barramento mínimo entre a jornada e o contato (pré-seleção de necessidade) + navegação direta. */
export const NEED_EVENT = 'am:need'

export const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches || controller.staticMode

/**
 * Navegação direta: distâncias curtas rolam suavemente; distâncias longas fazem um CORTE
 * (fade curto para carbono → salto → fade de volta). Evita atravessar a jornada inteira em alta velocidade
 * e garante que o estado visual de destino seja calculado corretamente.
 */
export function jumpTo(y: number, after?: () => void) {
  const dist = Math.abs(y - window.scrollY)
  if (dist < window.innerHeight * 2.5 || prefersReduced()) {
    window.scrollTo({ top: y, behavior: prefersReduced() ? 'auto' : 'smooth' })
    if (prefersReduced()) controller.snap()
    after && window.setTimeout(after, 600)
    return
  }
  const cut = document.getElementById('cut')
  cut?.classList.add('on')
  window.setTimeout(() => {
    window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior })
    controller.snap()
    requestAnimationFrame(() => cut?.classList.remove('on'))
    after?.()
  }, 260)
}

export function goToContact(need?: NeedId) {
  if (need) window.dispatchEvent(new CustomEvent(NEED_EVENT, { detail: need }))
  const el = document.getElementById('contato')
  if (!el) return
  jumpTo(el.getBoundingClientRect().top + window.scrollY, () => document.getElementById('contact-first')?.focus({ preventScroll: true }))
}

export function goToScene(sceneId: string, at = 0) {
  jumpTo(controller.sceneStart(sceneId, at) + 2)
}

export function goToTarget(target: string) {
  if (target.startsWith('cena-')) return goToScene(target.slice(5), target === 'cena-inicio' ? 0 : 0.02)
  if (target === 'contato') return goToContact()
  const el = document.getElementById(target)
  if (el) jumpTo(el.getBoundingClientRect().top + window.scrollY)
}
