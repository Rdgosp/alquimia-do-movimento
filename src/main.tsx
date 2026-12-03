import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/anton/latin.css'
import '@fontsource/anton/latin-ext.css'
import '@fontsource/instrument-serif/latin-400.css'
import '@fontsource/instrument-serif/latin-400-italic.css'
import '@fontsource/instrument-serif/latin-ext-400-italic.css'
import '@fontsource/jetbrains-mono/latin-400.css'
import '@fontsource/jetbrains-mono/latin-ext-400.css'
import './styles/base.css'
import './styles/layout.css'
import './styles/scenes-acts.css'
import './styles/scenes-exp.css'
import './styles/scenes-exp2.css'
import './styles/ui.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// ferramenta de inspeção (apenas em desenvolvimento): __am.go('exp02', 0.5)
if (import.meta.env.DEV) {
  import('./continuity/controller').then(({ controller }) => {
    ;(window as unknown as Record<string, unknown>).__am = {
      controller,
      go: (id: string, p: number) => {
        window.scrollTo({ top: controller.sceneStart(id, p), behavior: 'instant' as ScrollBehavior })
        controller.snap()
      },
    }
  })
}
