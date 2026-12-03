import { fictionalBrand } from '../content/content'
import { useEffect, useRef } from 'react'
import { media, videos } from '../content/media'
import { manageVideo } from '../components/videoManager'

/**
 * D-01…D-06 — Peças da campanha fictícia MARÉ.
 * Uma ideia, uma identidade, composições diferentes por formato. Key visuals gerados com IA (16:9 e 9:16);
 * o texto é aplicado por cima, como num sistema de conteúdo real.
 */
const WIDE = new Set(['film', 'banner', 'post'])

/** peças que são filme de verdade (as demais são estáticas, como num plano de mídia) */
const MOVING: Record<string, string> = { film: videos.kv169, vertical: videos.kv916 }

export function FormatCard({ kind, label }: { kind: string; label: string }) {
  const vid = useRef<HTMLVideoElement>(null)
  useEffect(() => manageVideo(vid.current), [])
  const poster = WIDE.has(kind) ? media.kv169 : media.kv916
  return (
    <div className={`fmt fmt-${kind}`}>
      {MOVING[kind] ? (
        <video ref={vid} className="fmt-img" src={MOVING[kind]} poster={poster} muted loop playsInline preload="metadata" />
      ) : (
        <img className="fmt-img" src={poster} alt="" decoding="async" />
      )}
      <div className="fmt-shade" />
      <div className="fmt-copy">
        <span className="fmt-brand">{fictionalBrand.name}</span>
        <span className="fmt-claim">{fictionalBrand.claim}</span>
        {kind !== 'banner' && <span className="fmt-cta">Peça o seu</span>}
      </div>
      <span className="fmt-label">{label}</span>
    </div>
  )
}
