import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { seg, smooth, easeInOut, easeOut, lerp, pulse } from '../continuity/math'
import { identity } from '../content/content'
import { KText, seekVideo, videoReady, nextPaint, wavePath } from './kit'

/**
 * POST 02 — TRANSFORMAR ESPAÇOS (FOOH), mesmo formato making-of do piloto (4:5, 1080×1350)
 * Capa: “E se a sua fachada parasse a rua?” → a loja como ela é (visor de câmera) → direção: o movimento é
 * desenhado sobre a fachada (trajetória, escala, impacto) → a marca ganha vida (onda de café) → o plano vira um post
 * num celular (“feita para as redes”) → para quem serve → assinatura.
 * Tempos amarrados à transcrição palavra a palavra da locução (p2-vo.wav, começa em VO_AT).
 */
export const POST02 = { duration: 25, fps: 30, width: 1080, height: 1350, name: 'post-02-fachada-fooh' }
export const VO_AT = 0.4

const A = '/assets-src/video/'
const SRC = { fooh: A + 'post02-fooh-10s.mp4', still: A + 'post02-fachada-v.png' }
const CLIP = 10.04 // duração do clipe
const BURST = 3.8 // instante do clipe em que o café começa a sair do letreiro
const w = (s: number) => VO_AT + s

const CUE = {
  rua: w(1.88),
  comeca: w(2.64),
  direcao: w(6.44),
  marca: w(7.38),
  letreiro: w(9.96),
  intervencao: w(12.1),
  redes: w(14.22),
  para: w(16.06),
  inaug: w(16.2),
  lanc: w(17.2),
  camp: w(18.14),
  eu: w(19.68),
  ideias: w(21.4),
}

/** tempo do clipe para cada instante do post: calmo e lento até “a marca”, depois a onda em quase tempo real */
function clipTime(t: number) {
  const hold = BURST - 0.5
  if (t <= CUE.direcao + 0.3) return lerp(0, hold, seg(t, 0, CUE.direcao + 0.3))
  if (t <= CUE.marca) return hold // congela: a direção desenha o movimento sobre a fachada
  return Math.min(CLIP - 0.05, hold + (t - CUE.marca) * 0.8)
}

// retângulo do celular (o plano vira um post)
const PH = { left: 280, top: 330, w: 520, h: 924, r: 64 }

export function Post02() {
  const [t, setT] = useState(0)
  const vid = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    ;(window as unknown as Record<string, unknown>).__render = {
      ready: async () => {
        await Promise.all([videoReady(vid.current), document.fonts.ready])
      },
      setTime: async (time: number) => {
        const ct = clipTime(time)
        await seekVideo(vid.current, ct, CLIP - 0.05)
        setT(time)
        await nextPaint()
      },
    }
  }, [])

  // ── A · capa ──
  const coverOut = easeInOut(seg(t, CUE.comeca - 0.25, CUE.comeca + 0.35))
  const underline = easeOut(seg(t, CUE.rua - 0.15, CUE.rua + 0.3))
  const punch = pulse(t, CUE.rua, CUE.rua + 0.4, 0.4)
  const push = lerp(1.04, 1.0, smooth(seg(t, 0, CUE.comeca)))

  // ── B · a loja como ela é (visor) ──
  const vfOn = smooth(seg(t, CUE.comeca, CUE.comeca + 0.35)) * (1 - smooth(seg(t, CUE.direcao - 0.2, CUE.direcao + 0.2)))

  // ── C · direção: o movimento desenhado sobre a fachada ──
  const plan = smooth(seg(t, CUE.direcao - 0.1, CUE.direcao + 0.25)) * (1 - smooth(seg(t, CUE.marca + 0.15, CUE.marca + 0.6)))
  const draw = easeInOut(seg(t, CUE.direcao, CUE.marca))
  const tagK = (i: number) => easeOut(seg(t, CUE.direcao + 0.15 + i * 0.22, CUE.direcao + 0.5 + i * 0.22))

  // ── D · a marca ganha vida ──
  const res1 = pulse(t, CUE.marca, CUE.letreiro + 0.1, 0.08)
  const res2 = pulse(t, CUE.letreiro + 0.1, CUE.intervencao - 0.1, 0.08)

  // ── E · vira post no celular ──
  const ph = easeInOut(seg(t, CUE.intervencao - 0.2, CUE.intervencao + 0.7))
  const inPhone = t >= CUE.intervencao - 0.2
  const clip = `inset(${PH.top * ph}px ${(1080 - PH.left - PH.w) * ph}px ${(1350 - PH.top - PH.h) * ph}px ${PH.left * ph}px round ${PH.r * ph}px)`
  const phText = pulse(t, CUE.intervencao, CUE.para - 0.2, 0.08)

  // ── F · para quem / G · assinatura ──
  const forBlock = pulse(t, CUE.para - 0.1, CUE.eu - 0.1, 0.06)
  const dim = smooth(seg(t, CUE.para - 0.35, CUE.para + 0.1)) * 0.62 + smooth(seg(t, CUE.eu - 0.4, CUE.eu + 0.2)) * 0.38
  const end = smooth(seg(t, CUE.eu - 0.3, CUE.eu + 0.4))

  const vidStyle: CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }

  // trajetória da onda (coordenadas do quadro 1080×1350): do letreiro, arco sobre a fachada, até a calçada à direita
  const path = 'M 520 500 C 640 400, 860 410, 930 560 S 925 1000, 940 1230'
  const PATH_LEN = 1400

  return (
    <div className="post">
      {/* fundo do momento “celular”: a mesma loja, desfocada */}
      <div className="post-layer" style={{ opacity: inPhone ? ph : 0 }}>
        <img src={SRC.still} alt="" style={{ ...vidStyle, filter: 'blur(26px) brightness(0.45)', transform: 'scale(1.15)' }} />
      </div>

      {/* plano principal: a fachada (vira o post dentro do celular) */}
      <div className="post-layer" style={{ clipPath: clip }}>
        <video ref={vid} src={SRC.fooh} muted playsInline preload="auto" style={{ ...vidStyle, transform: `scale(${push * lerp(1, 0.86, ph)})`, filter: `saturate(${1 - plan * 0.55}) brightness(${1 - plan * 0.25})` }} />
        {/* C · prancheta de direção sobre a imagem congelada */}
        <div className="p2-plan" style={{ opacity: plan }}>
          <div className="p2-grid" />
          <svg viewBox="0 0 1080 1350" className="p2-traj">
            <path d={path} style={{ strokeDasharray: `${PATH_LEN}`, strokeDashoffset: PATH_LEN * (1 - draw) }} />
            <circle cx="520" cy="500" r={10 * tagK(0)} />
            <circle cx="940" cy="1230" r={14 * tagK(2)} className="hit" />
          </svg>
          <span className="p2-tag" style={{ left: 250, top: 400, opacity: tagK(0), transform: `translateY(${(1 - tagK(0)) * 20}px)` }}>
            origem · o letreiro
          </span>
          <span className="p2-tag" style={{ left: 440, top: 330, opacity: tagK(1), transform: `translateY(${(1 - tagK(1)) * 20}px)` }}>
            trajetória · escala da fachada
          </span>
          <span className="p2-tag acid" style={{ right: 170, top: 1160, opacity: tagK(2), transform: `translateY(${(1 - tagK(2)) * 20}px)` }}>
            impacto · a calçada
          </span>
        </div>
      </div>
      {/* moldura do celular */}
      <div className="p2-phone" style={{ left: PH.left, top: PH.top, width: PH.w, height: PH.h, borderRadius: PH.r, opacity: ph }}>
        <i className="p2-notch" />
      </div>

      {/* B · visor de câmera */}
      <div className="vf" style={{ opacity: vfOn }}>
        <span className="vf-c tl" />
        <span className="vf-c tr" />
        <span className="vf-c bl" />
        <span className="vf-c br" />
        <span className="vf-rec t-tech">ANTES</span>
        <span className="vf-meta t-tech">PLANO FIXO · 4:5</span>
      </div>
      <div className="post-chip" style={{ opacity: vfOn }}>
        <KText text="Passo 1" t={t} at={CUE.comeca + 0.1} className="t-tech acid" />
        <KText text="a fachada, do jeito que ela é" t={t} at={CUE.comeca + 0.25} className="t-tech" stagger={0.012} />
      </div>
      <div className="post-chip" style={{ opacity: plan, top: 150, bottom: 'auto' }}>
        <KText text="Passo 2 · direção" t={t} at={CUE.direcao} className="t-tech acid" />
        <KText text="desenhar o movimento antes de gerar" t={t} at={CUE.direcao + 0.15} className="t-tech" stagger={0.012} />
      </div>

      <div className="post-grad-top" />
      <div className="post-grad-bot" style={{ opacity: Math.max(1 - coverOut, res1, res2) * (1 - ph) }} />
      <div className="post-dim" style={{ opacity: dim }} />

      {/* capa */}
      <h1 className="post-cover p2-cover" style={{ opacity: 1 - coverOut, transform: `translateY(${-coverOut * 60}px) scale(${1 + punch * 0.025})` }}>
        <span className="t-tech post-cover-kicker">Bastidores · 02</span>
        <span className="t-struct p2-cover-a">E se a sua fachada</span>
        <span className="p2-cover-b">
          <span className="t-struct">parasse a rua?</span>
          <i className="p2-underline" style={{ transform: `scaleX(${underline})` }} />
        </span>
      </h1>

      {/* D · frases cinéticas */}
      <p className="post-big" style={{ opacity: res1 }}>
        <KText text="A marca" t={t} at={CUE.marca} className="t-struct" />
        <KText text="ganha vida." t={t} at={CUE.marca + 0.25} className="t-expr acid" />
      </p>
      <p className="post-big" style={{ opacity: res2 }}>
        <KText text="Sai do letreiro." t={t} at={CUE.letreiro + 0.1} className="t-struct" />
        <KText text="Toma a calçada." t={t} at={CUE.letreiro + 0.9} className="t-expr acid" />
      </p>

      {/* E · texto do momento celular */}
      <div className="p2-phtext" style={{ opacity: phText }}>
        <KText text="Intervenção digital" t={t} at={CUE.intervencao + 0.2} className="t-struct" stagger={0.018} />
        <KText text="feita para as redes." t={t} at={CUE.redes} className="t-expr acid" stagger={0.02} />
      </div>

      {/* F · para quem */}
      <div className="post-for2" style={{ opacity: forBlock }}>
        <p className="kicker">Para</p>
        {[
          ['Inauguração', CUE.inaug],
          ['Lançamento', CUE.lanc],
          ['Campanha de temporada', CUE.camp],
        ].map(([txt, at]) => (
          <div key={txt as string} className="post-for2-row">
            <i style={{ transform: `scaleX(${easeOut(seg(t, (at as number) - 0.05, (at as number) + 0.35))})` }} />
            <KText text={txt as string} t={t} at={at as number} className="t-struct" stagger={0.018} />
          </div>
        ))}
      </div>

      {/* topo e assinatura */}
      <div className="post-top t-tech" style={{ opacity: (1 - end) * smooth(seg(t, CUE.comeca, CUE.comeca + 0.5)) }}>
        <span>{identity.name}</span>
        <span className="acid">02 · Transformar espaços</span>
      </div>
      <div className="post-end" style={{ opacity: end }}>
        <svg className="post-wave" viewBox="0 0 1080 80" preserveAspectRatio="none">
          <path d={wavePath(t, 0)} />
          <path d={wavePath(t, 1.3)} className="w2" />
        </svg>
        <p className="t-tech brass">Série · O que dá para fazer · 2/7</p>
        <p className="post-name">
          <KText text={identity.name} t={t} at={CUE.eu + 0.1} className="t-struct" stagger={0.03} />
        </p>
        <p className="t-tech post-role">{identity.role}</p>
        <p className="post-tag">
          <KText text={identity.tagline} t={t} at={CUE.ideias} className="t-expr" stagger={0.03} />
        </p>
        <p className="t-tech post-cta">Portfólio completo no link do perfil</p>
      </div>
      <p className="post-disclaimer t-tech">Marca fictícia (MARÉ). Fachada e efeito gerados com IA para demonstração.</p>
    </div>
  )
}
