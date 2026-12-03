import { useEffect, useRef, useState } from 'react'
import { SceneLayer, useScene, setStyle } from '../continuity/useScene'
import { experiences, fictionalBrand } from '../content/content'
import { seg, smooth, easeInOut, lerp } from '../continuity/math'
import { T } from '../continuity/transitions'
import { ExpCopy } from '../components/ExpCopy'
import { FormatCard } from './FormatCard'
import { phoneScreenRect } from '../continuity/handoffRects'
import { NODES, step, intent, nodeText, type ChatCtx } from '../components/chatbot'
import { goToContact, prefersReduced } from '../components/bus'

const exp = experiences[4]
const OUT = T('exp05>exp06').range

type Msg = { from: 'bot' | 'user'; text: string }

/**
 * EXPERIÊNCIA 05 — QUANDO A COMUNICAÇÃO RESPONDE
 * A peça vertical da cena 04 chega já no retângulo da tela; o aparelho se forma ao redor.
 * A peça sobe e vira o cabeçalho de uma conversa: a comunicação deixa de ser unidirecional.
 * Demonstração identificada: máquina de estados local, sem IA conectada.
 * Saída: a tela se inclina para trás e vira o chão de um pequeno mundo (cena 06).
 */
export function Exp05() {
  const phone = useRef<HTMLDivElement>(null)
  const bezel = useRef<HTMLDivElement>(null)
  const poster = useRef<HTMLDivElement>(null)
  const chat = useRef<HTMLDivElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const [msgs, setMsgs] = useState<Msg[]>([{ from: 'bot', text: nodeText('start', {}) }])
  const [node, setNode] = useState('start')
  const [ctx, setCtx] = useState<ChatCtx>({})
  const [typing, setTyping] = useState(false)
  const [input, setInput] = useState('')

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: prefersReduced() ? 'auto' : 'smooth' })
  }, [msgs, typing])

  const answer = (userText: string, next: string, nctx: ChatCtx) => {
    setMsgs((m) => [...m, { from: 'user', text: userText }])
    setTyping(true)
    window.setTimeout(
      () => {
        setTyping(false)
        setNode(next)
        setCtx(nctx)
        setMsgs((m) => [...m, { from: 'bot', text: nodeText(next, nctx) }])
        if (NODES[next].action === 'contact') window.setTimeout(() => goToContact('atendimento'), 700)
      },
      prefersReduced() ? 80 : 650,
    )
  }

  useScene('exp05', (p, c) => {
    const { vw, vh, mobile } = c
    const s = phoneScreenRect(vw, vh, mobile)
    const out = easeInOut(seg(p, OUT[0], OUT[1]))
    const tilt = lerp(0, 54, out)
    const sc = lerp(1, mobile ? 1.35 : 1.55, out)
    setStyle(phone.current, {
      left: `${s.x}px`,
      top: `${s.y}px`,
      width: `${s.w}px`,
      height: `${s.h}px`,
      transform: `translateY(${out * vh * 0.06}px) rotateX(${tilt}deg) scale(${sc})`,
      opacity: 1 - smooth(seg(out, 0.7, 1)),
    })
    const form = smooth(seg(p, 0.02, 0.12))
    setStyle(bezel.current, { opacity: form * (1 - out), transform: `scale(${lerp(1.06, 1, form)})` })
    const up = easeInOut(seg(p, 0.1, 0.24))
    setStyle(poster.current, { transform: `translateY(${-up * 82}%) scale(${lerp(1, 0.92, up)})`, opacity: 1 - seg(p, 0.2, 0.26) })
    setStyle(chat.current, { opacity: smooth(seg(p, 0.16, 0.26)) * (1 - smooth(seg(out, 0, 0.4))) })
    setStyle(grid.current, { opacity: smooth(seg(out, 0.2, 0.8)) })
    // no celular, o texto comercial cede a tela para a conversa
    const copyEnd = mobile ? 0.42 : 0.78
    setStyle(copy.current, { '--o': (smooth(seg(p, 0.12, 0.26)) * (1 - smooth(seg(p, copyEnd, copyEnd + 0.06)))).toFixed(3), visibility: mobile && p > copyEnd + 0.06 ? 'hidden' : 'inherit' })
  })

  const options = typing ? [] : NODES[node].options
  return (
    <SceneLayer id="exp05" label={`Experiência ${exp.number}: ${exp.title}`} z={3}>
      <div className="e5-space">
        <div className="e5-phone" ref={phone}>
          <div className="e5-bezel" ref={bezel} aria-hidden="true">
            <span className="e5-notch" />
          </div>
          <div className="e5-screen">
            <div className="e5-poster" ref={poster} aria-hidden="true">
              <FormatCard kind="vertical" label="Vertical 9:16" />
            </div>
            <div className="e5-chat" ref={chat}>
              <header className="e5-head">
                <span className="e5-avatar" aria-hidden="true">
                  ≈
                </span>
                <span>
                  <b>{fictionalBrand.name}</b> · assistente
                  <small>demonstração · respostas predefinidas</small>
                </span>
              </header>
              <div className="e5-log" ref={log} role="log" aria-live="polite" aria-label="Conversa de demonstração">
                {msgs.map((m, i) => (
                  <div key={i} className={`e5-msg ${m.from}`}>
                    {m.text}
                  </div>
                ))}
                {typing && (
                  <div className="e5-msg bot typing" aria-label="digitando">
                    <i />
                    <i />
                    <i />
                  </div>
                )}
              </div>
              <div className="e5-opts">
                {options.map((o) => (
                  <button
                    key={o.id}
                    onClick={() => {
                      const r = step(o.id, ctx)
                      answer(o.label, r.node, r.ctx)
                    }}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
              <form
                className="e5-input"
                onSubmit={(e) => {
                  e.preventDefault()
                  const t = input.trim()
                  if (!t || typing) return
                  setInput('')
                  answer(t, intent(t), ctx)
                }}
              >
                <label className="sr-only" htmlFor="e5-text">
                  Escreva uma mensagem para o assistente de demonstração
                </label>
                <input id="e5-text" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Escreva algo…" autoComplete="off" maxLength={140} />
                <button type="submit" aria-label="Enviar">
                  →
                </button>
              </form>
            </div>
            <div className="e5-grid" ref={grid} aria-hidden="true" />
          </div>
        </div>
      </div>
      <ExpCopy ref={copy} exp={exp} />
    </SceneLayer>
  )
}
