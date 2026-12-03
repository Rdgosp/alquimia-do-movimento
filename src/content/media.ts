/**
 * MÍDIAS DO PORTFÓLIO (public/media)
 * Geradas com IA (Higgsfield) para demonstração — pessoa, fachada e marca são fictícias.
 * Para trocar por material real, substitua o arquivo mantendo o nome (ou altere o caminho aqui).
 * Originais em alta resolução: assets-src/higgsfield/ (fora do repositório).
 */
const B = `${import.meta.env.BASE_URL}media/`

export const media = {
  /** A-01a — captação em chroma key (antes) */
  chroma: `${B}a01-chroma.webp`,
  /** A-01c — mesma tomada com cenário virtual e luz integrada (depois) */
  composite: `${B}a01-composicao.webp`,
  /** A-02a — fachada frontal real (vitrine: x 11,75%–69,25%, y 28,5%–86%) */
  facade: `${B}a02-fachada.webp`,
  /** A-02b — mesma fachada com intervenção FOOH (maré de café) */
  facadeAfter: `${B}a02-fachada-fooh.webp`,
  /** C-01 — personagem “Grão” (versão premium), fundo transparente */
  grao: `${B}c01-grao.webp`,
  /** D-01/D-02 — key visuals da campanha */
  kv169: `${B}d01-kv-16x9.webp`,
  kv916: `${B}d02-kv-9x16.webp`,
}

/**
 * VÍDEOS (stills animados com IA — Kling 3.0 Turbo / Grok Video Lite, 5 s, 720p, sem áudio).
 * O primeiro quadro de cada vídeo é a própria foto: a troca foto → vídeo é invisível.
 */
export const videos = {
  composite: `${B}a01-composicao.mp4`,
  /** mesmo plano, fundo chroma — edição de vídeo (FLUX 3 Video Edit) do plano final: movimento idêntico */
  chroma: `${B}a01-chroma.mp4`,
  facadeAfter: `${B}a02-fachada-fooh.mp4`,
  kv169: `${B}d01-kv-16x9.mp4`,
  kv916: `${B}d02-kv-9x16.mp4`,
}
