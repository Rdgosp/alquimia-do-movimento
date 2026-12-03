import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { seg, smooth, easeInOut, easeOut, lerp, pulse, clamp } from '../continuity/math'
import { identity } from '../content/content'

/**
 * POST 01 v3 — PRODUÇÃO HÍBRIDA, formato MAKING-OF (LinkedIn 4:5, 1080×1350, 22,5 s)
 * Capa: “Esta fábrica não existe.” → volta para a captação no monitor (fundo verde) → breakdown em camadas 3D
 * (captação · recorte · cenário IA · luz + integração) → resultado → para quem serve → assinatura.
 * O narrador é o Rodrigo (voz clonada): o ator aparece como material de bastidor (monitor, camadas, câmera lenta),
 * nunca como quem fala. Tempos amarrados à transcrição palavra a palavra da locução (voD.wav, começa em VO_AT).
 */
export const POST01 = { duration: 22.5, fps: 30, width: 1080, height: 1350, name: 'post-01-producao-hibrida' }
export const VO_AT = 0.4

const A = '/assets-src/video/'
const SRC = { final: A + 'post01-fabrica-15s.mp4', chroma: A + 'post01-chroma-15s.mp4', matte: A + 'post01-matte-15s.mp4', capa: A + 'post01-capa.jpg', plate: A + 'post01-plate.jpg' }
const w = (s: number) => VO_AT + s // tempo da palavra na locução → tempo do vídeo

// ── deixas (palavras da locução) ──
const CUE = {
  existe: w(1.12),
  ator: w(2.16),
  trabalho: w(4.88),
  recorte: w(5.6),
  cenario: w(6.3),
  luz: w(8.34),
  resultado: w(10.08),
  sem: w(12.14),
  video: w(14.34),
  treino: w(15.58),
  lanc: w(16.58),
  eu: w(17.88),
}

/** texto cinético: cada letra sobe de dentro de uma máscara, em cascata */
function KText({ text, t, at, className = '', stagger = 0.022, dur = 0.45, style }: { text: string; t: number; at: number; className?: string; stagger?: number; dur?: number; style?: CSSProperties }) {
  let i = 0
  return (
    <span className={`kt ${className}`} style={style} aria-label={text}>
      {text.split(' ').map((word, wi) => (
        <span key={wi} className="kt-w">
          {[...word].map((ch) => {
            const k = easeOut(seg(t, at + i * stagger, at + i * stagger + dur))
            i++
            return (
              <span key={i} className="kt-c" style={{ transform: `translateY(${(1 - k) * 110}%) rotate(${(1 - k) * 8}deg)`, opacity: k }}>
                {ch}
              </span>
            )
          })}
        </span>
      ))}
    </span>
  )
}

const LAYERS = [
  { n: '01', label: 'Captação real', sub: 'estúdio · fundo verde', at: CUE.trabalho },
  { n: '02', label: 'Recorte', sub: 'pessoa isolada do fundo', at: CUE.recorte },
  { n: '03', label: 'Cenário com IA', sub: 'fábrica gerada', at: CUE.cenario },
  { n: '04', label: 'Luz + integração', sub: 'direção de fotografia', at: CUE.luz },
]

export function Post01() {
  const [t, setT] = useState(0)
  const v = {
    mon: useRef<HTMLVideoElement>(null),
    l1: useRef<HTMLVideoElement>(null),
    l2: useRef<HTMLVideoElement>(null),
    l4: useRef<HTMLVideoElement>(null),
    fin: useRef<HTMLVideoElement>(null),
  }

  useEffect(() => {
    const seek = (el: HTMLVideoElement | null, time: number) =>
      new Promise<void>((res) => {
        if (!el) return res()
        const tt = clamp(time, 0, 14.95)
        if (Math.abs(el.currentTime - tt) < 0.001) return res()
        const done = () => {
          el.removeEventListener('seeked', done)
          res()
        }
        el.addEventListener('seeked', done)
        el.currentTime = tt
      })
    const ready = (el: HTMLVideoElement | null) =>
      new Promise<void>((res) => {
        if (!el || el.readyState >= 2) return res()
        el.addEventListener('loadeddata', () => res(), { once: true })
      })
    ;(window as unknown as Record<string, unknown>).__render = {
      ready: async () => {
        await Promise.all([...Object.values(v).map((r) => ready(r.current)), document.fonts.ready])
      },
      setTime: async (time: number) => {
        // material de bastidor em câmera lenta: o ator nunca “fala” a locução
        const monT = 1 + Math.max(0, time - 2.3) * 0.55
        const bdT = monT // as camadas continuam o mesmo instante do monitor
        const finT = 1 + Math.max(0, time - 2.3) * 0.55
        await Promise.all([seek(v.mon.current, monT), seek(v.l1.current, bdT), seek(v.l2.current, bdT), seek(v.l4.current, bdT), seek(v.fin.current, finT)])
        setT(time)
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      },
    }
  }, [])

  // ── A · capa ──
  const capaOut = easeInOut(seg(t, 2.3, 3.0)) // “rebobina” para a captação
  const strike = easeOut(seg(t, CUE.existe + 0.05, CUE.existe + 0.4))
  const shake = pulse(t, CUE.existe, CUE.existe + 0.35, 0.3) * Math.sin(t * 90) * 6

  // ── B · monitor (fundo verde) ──
  const monUi = smooth(seg(t, 2.8, 3.2))
  const Fx = lerp(112, -12, capaOut) // frente da onda indo da direita para a esquerda
  const capaClip = `inset(0 ${100 - Fx}% 0 0)`

  // ── C · breakdown em camadas ──
  const bdIn = easeInOut(seg(t, CUE.trabalho - 0.1, CUE.trabalho + 0.7))
  const collapse = easeInOut(seg(t, CUE.luz + 1.0, CUE.luz + 1.8))
  const gapOf = (i: number) => (i === 0 ? 1 : easeOut(seg(t, LAYERS[i].at - 0.1, LAYERS[i].at + 0.5)))
  const bdVisible = t >= CUE.trabalho - 0.1 && t < CUE.luz + 1.85
  const CARD_W = 860
  const CARD_H = 484
  const fullScale = 1350 / CARD_H
  const stageScale = lerp(lerp(fullScale, 0.7, bdIn), fullScale, collapse)
  const rotX = lerp(lerp(0, 36, bdIn), 0, collapse)
  const rotZ = lerp(lerp(0, -16, bdIn), 0, collapse)
  const gap = 210 * (1 - collapse)

  // ── D · resultado ──
  const finIn = t >= CUE.luz + 1.8
  // a câmera sai do ator e vai para a linha de produção: o cenário é o protagonista do resultado
  const pan = easeInOut(seg(t, CUE.resultado + 0.6, CUE.sem + 1.2))
  const dim = smooth(seg(t, CUE.video - 0.4, CUE.video + 0.2)) * 0.6 + smooth(seg(t, CUE.eu - 0.4, CUE.eu + 0.2)) * 0.4
  const res1 = pulse(t, CUE.resultado, CUE.sem, 0.08)
  const res2 = pulse(t, CUE.sem, CUE.video - 0.1, 0.08)
  const forBlock = pulse(t, CUE.video - 0.2, CUE.eu - 0.1, 0.06)
  const end = smooth(seg(t, CUE.eu - 0.3, CUE.eu + 0.4))
  const layerNow = LAYERS.reduce((acc, l, i) => (t >= l.at - 0.1 ? i : acc), -1)

  const wavePath = (n: number, amp = 14) => {
    let d = ''
    for (let x = 0; x <= 1080; x += 12) {
      const y = 40 + Math.sin(x * 0.012 + t * 1.6 + n) * amp * (0.4 + 0.6 * Math.sin(x * 0.004 + t * 0.4)) + Math.sin(x * 0.031 - t * 2.2) * 5
      d += `${x === 0 ? 'M' : 'L'}${x} ${y.toFixed(1)} `
    }
    return d
  }
  const vidStyle: CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }

  return (
    <div className="post">
      {/* D · resultado em tela cheia (câmera lenta, a câmera desliza para a linha de produção) */}
      <div className="post-layer" style={{ visibility: finIn ? 'visible' : 'hidden', transform: `scale(${1 + pan * 0.3})`, transformOrigin: '85% 45%' }}>
        <video ref={v.fin} src={SRC.final} muted playsInline preload="auto" style={{ ...vidStyle, objectPosition: `${lerp(49, 86, pan)}% 50%` }} />
      </div>

      {/* B · monitor de captação */}
      <div className="post-layer" style={{ visibility: t < CUE.trabalho + 0.8 ? 'visible' : 'hidden', opacity: 1 - bdIn }}>
        <video ref={v.mon} src={SRC.chroma} muted playsInline preload="auto" style={vidStyle} />
        <div className="vf" style={{ opacity: monUi }}>
          <span className="vf-c tl" />
          <span className="vf-c tr" />
          <span className="vf-c bl" />
          <span className="vf-c br" />
          <span className="vf-rec t-tech">● REC</span>
          <span className="vf-tc t-tech">00:00:{String(Math.floor(3 + t)).padStart(2, '0')}:{String(Math.floor((t * 24) % 24)).padStart(2, '0')}</span>
          <span className="vf-meta t-tech">TAKE 03 · 24 FPS · ISO 800</span>
        </div>
        <div className="post-chip" style={{ opacity: monUi * (1 - bdIn) }}>
          <KText text="Bastidor:" t={t} at={2.9} className="t-tech acid" />
          <KText text="gravado num estúdio, com fundo verde" t={t} at={3.05} className="t-tech" stagger={0.012} />
        </div>
      </div>

      {/* A · capa (foto final, a onda “rebobina” da direita para a esquerda) */}
      <div className="post-layer" style={{ clipPath: capaClip, visibility: capaOut < 1 ? 'visible' : 'hidden' }}>
        <img src={SRC.capa} alt="" style={{ ...vidStyle, transform: `scale(${lerp(1.06, 1, smooth(seg(t, 0, 2.6)))})` }} />
        <div className="post-grad-bot" />
      </div>
      <div className="post-front" style={{ left: `${Fx}%`, opacity: capaOut > 0.01 && capaOut < 0.99 ? 1 : 0 }} />

      {/* C · breakdown em camadas 3D */}
      {(
        <div className="bd" style={{ visibility: bdVisible ? 'visible' : 'hidden' }}>
          <div className="bd-stage" style={{ transform: `translate(-50%, -50%) scale(${stageScale}) rotateX(${rotX}deg) rotateZ(${rotZ}deg)` }}>
            {LAYERS.map((l, i) => {
              const k = gapOf(i)
              const z = i * gap * k
              const op = i === 0 ? 1 : smooth(seg(t, l.at - 0.1, l.at + 0.25))
              return (
                <div key={l.n} className={`bd-card ${layerNow === i ? 'on' : ''}`} style={{ width: CARD_W, height: CARD_H, transform: `translateZ(${z}px)`, opacity: op }}>
                  {i === 0 && <video ref={v.l1} src={SRC.chroma} muted playsInline preload="auto" style={vidStyle} />}
                  {i === 1 && <video ref={v.l2} src={SRC.matte} muted playsInline preload="auto" style={{ ...vidStyle, mixBlendMode: 'screen' }} />}
                  {i === 2 && <img src={SRC.plate} alt="" style={vidStyle} />}
                  {i === 3 && <video ref={v.l4} src={SRC.final} muted playsInline preload="auto" style={vidStyle} />}
                  <span className="bd-tag t-tech" style={{ opacity: 1 - collapse }}>
                    {l.n}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}
      <div className="bd-list" style={{ opacity: bdIn * (1 - collapse) }}>
        {LAYERS.map((l, i) => {
          const k = easeOut(seg(t, l.at - 0.05, l.at + 0.4))
          return (
            <div key={l.n} className={`bd-item ${layerNow === i ? 'on' : ''}`} style={{ opacity: 0.25 + k * 0.75, transform: `translateX(${(1 - k) * -40}px)` }}>
              <b className="t-tech">{l.n}</b>
              <span className="t-struct">{l.label}</span>
              <em className="t-tech">{l.sub}</em>
            </div>
          )
        })}
      </div>

      <div className="post-grad-top" />
      <div className="post-dim" style={{ opacity: dim }} />

      {/* capa: título */}
      <h1 className="post-cover" style={{ opacity: 1 - capaOut, transform: `translateX(${shake}px)` }}>
        <span className="t-tech post-cover-kicker">Bastidores · 01</span>
        <span className="t-struct post-cover-a">Esta fábrica</span>
        <span className="post-cover-b">
          <span className="t-struct">não existe.</span>
          <i className="post-strike" style={{ transform: `scaleX(${strike})` }} />
        </span>
      </h1>

      {/* resultado: frases cinéticas */}
      <p className="post-big" style={{ opacity: res1 }}>
        <KText text="Parece filmado" t={t} at={CUE.resultado} className="t-struct" />
        <KText text="na indústria." t={t} at={CUE.resultado + 0.25} className="t-expr acid" />
      </p>
      <p className="post-big" style={{ opacity: res2 }}>
        <KText text="Sem parar" t={t} at={CUE.sem} className="t-struct" />
        <KText text="a produção." t={t} at={CUE.sem + 0.2} className="t-expr acid" />
      </p>

      {/* para quem */}
      <div className="post-for2" style={{ opacity: forBlock }}>
        <p className="kicker">Para</p>
        {[
          ['Vídeo institucional', CUE.video],
          ['Treinamento', CUE.treino],
          ['Lançamento', CUE.lanc],
        ].map(([txt, at]) => (
          <div key={txt as string} className="post-for2-row">
            <i style={{ transform: `scaleX(${easeOut(seg(t, (at as number) - 0.05, (at as number) + 0.35))})` }} />
            <KText text={txt as string} t={t} at={at as number} className="t-struct" stagger={0.018} />
          </div>
        ))}
      </div>

      {/* topo e assinatura */}
      <div className="post-top t-tech" style={{ opacity: (1 - end) * smooth(seg(t, 2.6, 3.2)) }}>
        <span>{identity.name}</span>
        <span className="acid">01 · Produção híbrida</span>
      </div>
      <div className="post-end" style={{ opacity: end }}>
        <svg className="post-wave" viewBox="0 0 1080 80" preserveAspectRatio="none">
          <path d={wavePath(0)} />
          <path d={wavePath(1.3)} className="w2" />
        </svg>
        <p className="t-tech brass">Série · O que dá para fazer · 1/7</p>
        <p className="post-name">
          <KText text={identity.name} t={t} at={CUE.eu + 0.1} className="t-struct" stagger={0.03} />
        </p>
        <p className="t-tech post-role">{identity.role}</p>
        <p className="post-tag">
          <KText text={identity.tagline} t={t} at={CUE.eu + 1.1} className="t-expr" stagger={0.03} />
        </p>
        <p className="t-tech post-cta">Portfólio completo no link do perfil</p>
      </div>
      <p className="post-disclaimer t-tech">Pessoa e cenário gerados com IA para demonstração.</p>
    </div>
  )
}
