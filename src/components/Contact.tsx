import { useEffect, useMemo, useState } from 'react'
import { contact, contactCopy, identity, type NeedId } from '../content/content'
import { NEED_EVENT } from './bus'

/**
 * ATO VII — O PRÓXIMO MOVIMENTO
 * Contato curto: escolher necessidades + nome + uma frase. Gera um briefing.
 * Com canais configurados (content.ts), o CTA abre WhatsApp ou e-mail com o briefing.
 * Sem canais: MODO DEMONSTRATIVO — copia o briefing, claramente identificado.
 */
export function buildBriefing(needs: NeedId[], name: string, company: string, msg: string) {
  const labels = contactCopy.needs.filter((n) => needs.includes(n.id)).map((n) => `• ${n.label}`)
  return [
    `Olá, ${identity.name.split(' ')[0]}!`,
    '',
    `Sou ${name || '(nome)'}${company ? `, de ${company}` : ''}.`,
    labels.length ? 'Preciso de:' : 'Ainda estou definindo o que preciso.',
    ...labels,
    msg ? `\nIdeia: ${msg}` : '',
    '',
    '— enviado a partir de "Ideias em movimento"',
  ]
    .filter((l, i, a) => !(l === '' && a[i - 1] === ''))
    .join('\n')
    .trim()
}

export function Contact() {
  const [needs, setNeeds] = useState<NeedId[]>([])
  const [name, setName] = useState('')
  const [company, setCompany] = useState('')
  const [msg, setMsg] = useState('')
  const [status, setStatus] = useState('')

  useEffect(() => {
    const on = (e: Event) => {
      const id = (e as CustomEvent<NeedId>).detail
      setNeeds((n) => (n.includes(id) ? n : [...n, id]))
    }
    window.addEventListener(NEED_EVENT, on)
    return () => window.removeEventListener(NEED_EVENT, on)
  }, [])

  const briefing = useMemo(() => buildBriefing(needs, name, company, msg), [needs, name, company, msg])
  const configured = !!(contact.whatsapp || contact.email)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(briefing)
      setStatus(contactCopy.copied)
    } catch {
      setStatus('Não foi possível copiar automaticamente — selecione o texto do briefing.')
    }
  }
  const send = async () => {
    if (contact.whatsapp) {
      window.open(`https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(briefing)}`, '_blank', 'noopener')
      return
    }
    if (contact.email) {
      window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent('Nova ideia em movimento')}&body=${encodeURIComponent(briefing)}`
      return
    }
    await copy()
  }

  const toggle = (id: NeedId) => setNeeds((n) => (n.includes(id) ? n.filter((x) => x !== id) : [...n, id]))

  return (
    <section id="contato" className="contact" aria-labelledby="contact-title">
      <div className="ct-inner">
        <div className="ct-head">
          <p className="kicker">{contactCopy.kicker}</p>
          <h2 id="contact-title" className="t-struct ct-title">
            {contactCopy.title}
          </h2>
          <p className="t-expr ct-sub">{contactCopy.sub}</p>
        </div>

        <form
          className="ct-form"
          onSubmit={(e) => {
            e.preventDefault()
            send()
          }}
        >
          <fieldset className="ct-needs">
            <legend className="t-tech brass">{contactCopy.question}</legend>
            {contactCopy.needs.map((n, i) => (
              <button
                type="button"
                key={n.id}
                id={i === 0 ? 'contact-first' : undefined}
                className={`ct-chip ${needs.includes(n.id) ? 'on' : ''}`}
                aria-pressed={needs.includes(n.id)}
                onClick={() => toggle(n.id)}
              >
                <span className="t-tech">{String(i + 1).padStart(2, '0')}</span> {n.label}
              </button>
            ))}
          </fieldset>
          <div className="ct-fields">
            <label>
              <span className="t-tech">Seu nome</span>
              <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} />
            </label>
            <label>
              <span className="t-tech">Empresa / negócio (opcional)</span>
              <input value={company} onChange={(e) => setCompany(e.target.value)} autoComplete="organization" maxLength={80} />
            </label>
            <label className="wide">
              <span className="t-tech">A ideia em uma frase (opcional)</span>
              <textarea value={msg} onChange={(e) => setMsg(e.target.value)} rows={2} maxLength={400} />
            </label>
          </div>
          <div className="ct-actions">
            <button type="submit" className="btn btn--acid ct-cta">
              {contactCopy.cta} <span className="arrow">→</span>
            </button>
            <button type="button" className="btn btn--ghost" onClick={copy}>
              {contactCopy.copy}
            </button>
            <span className="t-tech ct-status" role="status" aria-live="polite">
              {status}
            </span>
          </div>
          {!configured && <p className="ct-demo tag tag--demo">{contactCopy.demoNote}</p>}
        </form>

        <aside className="ct-brief" aria-label="Prévia do briefing">
          <p className="t-tech brass">Briefing gerado</p>
          <pre>{briefing}</pre>
          <div className="ct-direct">
            <p className="t-tech brass">Contato direto</p>
            {configured ? (
              <ul>
                {contact.whatsapp && (
                  <li>
                    <a href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noopener">
                      WhatsApp
                    </a>
                  </li>
                )}
                {contact.email && (
                  <li>
                    <a href={`mailto:${contact.email}`}>{contact.email}</a>
                  </li>
                )}
                {contact.instagram && (
                  <li>
                    <a href={contact.instagram} target="_blank" rel="noopener">
                      Instagram
                    </a>
                  </li>
                )}
                {contact.linkedin && (
                  <li>
                    <a href={contact.linkedin} target="_blank" rel="noopener">
                      LinkedIn
                    </a>
                  </li>
                )}
              </ul>
            ) : (
              <p className="ct-none">Canais a configurar em src/content/content.ts (e-mail, WhatsApp, redes).</p>
            )}
          </div>
        </aside>
      </div>
      <footer className="ct-foot">
        <span className="t-struct">{identity.internal}</span>
        <span className="t-tech">{identity.motto.join(' / ')}</span>
        <span className="t-expr">{identity.closing.join(' ')}</span>
        <span className="t-tech">{identity.tagline}</span>
        <span className="t-tech ct-legal">
          © {new Date().getFullYear()} {identity.name}. Projetos marcados como demonstração são autorais; MARÉ é uma marca fictícia.
        </span>
      </footer>
    </section>
  )
}
