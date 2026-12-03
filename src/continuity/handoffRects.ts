import type { Rect } from './math'

/**
 * GEOMETRIA COMPARTILHADA DAS PASSAGENS
 * O objeto transferido termina a cena de origem exatamente no retângulo onde a cena de destino começa.
 * As duas cenas calculam esse retângulo pela mesma função — não há medição frágil nem salto.
 */

/** Exp01 → Exp02: a vitrine da fachada (vidro da vitrine na foto, ≈ 1,51:1) */
export const WINDOW_ASPECT = 575 / 381
export function windowStartRect(vw: number, vh: number): Rect {
  const h = Math.min(vh * 0.8, (vw * 0.92) / WINDOW_ASPECT)
  const w = h * WINDOW_ASPECT
  return { x: (vw - w) / 2, y: (vh - h) / 2, w, h }
}

/** Exp02 → Exp03 → Exp04: o personagem (viewBox 400×500) */
export function mascotRect(vw: number, vh: number, mobile: boolean): Rect {
  const h = mobile ? Math.min(vh * 0.36, vw * 0.8) : Math.min(vh * 0.62, vw * 0.4)
  const w = h * 0.8
  const cx = mobile ? vw * 0.5 : vw * 0.33
  const cy = mobile ? vh * 0.29 : vh * 0.52
  return { x: cx - w / 2, y: cy - h / 2, w, h }
}

/** moldura de fotograma ao redor do personagem (proporção 4:5 + margem de película) */
export function frameRect(vw: number, vh: number, mobile: boolean): Rect {
  const m = mascotRect(vw, vh, mobile)
  const pad = m.h * 0.1
  return { x: m.x - pad, y: m.y - pad, w: m.w + pad * 2, h: m.h + pad * 2 }
}

/** Exp04 → Exp05: tela do celular (9:19.5) */
export function phoneScreenRect(vw: number, vh: number, mobile: boolean): Rect {
  const h = mobile ? Math.min(vh * 0.68, 600) : Math.min(vh * 0.74, 700)
  const w = h * (9 / 19.5)
  const cx = mobile ? vw * 0.5 : vw * 0.33
  const cy = mobile ? vh * 0.42 : vh * 0.53
  return { x: cx - w / 2, y: cy - h / 2, w, h }
}
