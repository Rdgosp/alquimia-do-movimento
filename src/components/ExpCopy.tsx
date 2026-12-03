import { forwardRef } from 'react'
import type { Experience } from '../content/content'
import { goToContact } from './bus'

/**
 * Bloco comercial de cada experiência. Hierarquia enxuta:
 * o que é → provocação → o que faz → para quem → ação (+ natureza do material, discreta).
 */
export const ExpCopy = forwardRef<HTMLDivElement, { exp: Experience }>(function ExpCopy({ exp }, ref) {
  const v = (i: number) => ({ ['--i' as string]: i })
  return (
    <div ref={ref} className="exp-copy copy-reveal" id={`solucao-${exp.id}`}>
      <div className="kicker" style={v(0)}>
        {exp.number} · {exp.discipline}
      </div>
      <h2 style={v(1)}>{exp.title}</h2>
      <p className="headline" style={v(2)}>
        {exp.headline}
      </p>
      <p className="body" style={v(3)}>
        {exp.body}
      </p>
      <p className="for" style={v(4)}>
        <b>Para</b>
        {exp.applications.slice(0, 5).join(' · ')}
      </p>
      <div className="row" style={v(5)}>
        <button className="btn btn--ghost" onClick={() => goToContact(exp.need)}>
          {exp.cta} <span className="arrow">→</span>
        </button>
        <span className="nature">{exp.nature}</span>
      </div>
    </div>
  )
})
