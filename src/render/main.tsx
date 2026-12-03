/**
 * MODO DE GRAVAÇÃO (só desenvolvimento): render.html?post=01
 * Cada post é uma composição 1080×1350 dirigida por tempo. O script scripts/render-post.mjs
 * chama window.__render.setTime(t) quadro a quadro e captura a tela — vídeo fluido, sem depender do navegador em tempo real.
 */
import { createRoot } from 'react-dom/client'
import '@fontsource/anton/latin.css'
import '@fontsource/anton/latin-ext.css'
import '@fontsource/instrument-serif/latin-400.css'
import '@fontsource/instrument-serif/latin-400-italic.css'
import '@fontsource/instrument-serif/latin-ext-400-italic.css'
import '@fontsource/jetbrains-mono/latin-400.css'
import '@fontsource/jetbrains-mono/latin-ext-400.css'
import '../styles/base.css'
import './post.css'
import { Post01, POST01 } from './Post01'
import { Post02, POST02 } from './Post02'

const posts = { '01': { C: Post01, meta: POST01 }, '02': { C: Post02, meta: POST02 } }
const id = (new URLSearchParams(location.search).get('post') || '01') as keyof typeof posts
const { C, meta } = posts[id]

createRoot(document.getElementById('root')!).render(<C />)
;(window as unknown as Record<string, unknown>).__meta = meta
