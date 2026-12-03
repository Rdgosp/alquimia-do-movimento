import { useEffect, useRef, type ReactNode } from 'react'
import { controller, type SceneCb } from './controller'

/** Assina o progresso de uma cena. O callback escreve direto nos refs (sem re-render React por frame). */
export function useScene(id: string, cb: SceneCb) {
  const ref = useRef(cb)
  ref.current = cb
  useEffect(() => controller.subscribe(id, (p, ctx) => ref.current(p, ctx)), [id])
}

type LayerProps = { id: string; label: string; className?: string; children: ReactNode; z?: number }

/** Camada de cena no palco fixo. Visibilidade, `inert` e aria-hidden são geridos pelo controlador. */
export function SceneLayer({ id, label, className = '', children, z = 1 }: LayerProps) {
  return (
    <section
      ref={(el) => controller.registerLayer(id, el)}
      className={`scene scene-${id} ${className}`}
      aria-label={label}
      data-scene={id}
      style={{ zIndex: z }}
    >
      {children}
    </section>
  )
}

/** utilitário: aplica estilos apenas quando mudam (evita trabalho de layout redundante) */
export function setStyle(el: HTMLElement | SVGElement | null | undefined, styles: Record<string, string | number>) {
  if (!el) return
  const s = (el as HTMLElement).style
  for (const k in styles) {
    const v = String(styles[k])
    if (k.startsWith('--')) {
      if (s.getPropertyValue(k) !== v) s.setProperty(k, v)
    } else if ((s as unknown as Record<string, string>)[k] !== v) (s as unknown as Record<string, string>)[k] = v
  }
}
