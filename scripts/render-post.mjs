/**
 * Grava um post (render.html?post=XX) quadro a quadro e monta o MP4.
 * Uso: npm run dev (em outro terminal)  →  node scripts/render-post.mjs 01
 * Requer Chrome instalado (usa playwright-core com o navegador local) e ffmpeg no PATH.
 */
import { chromium } from 'playwright-core'
import { mkdirSync, rmSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'

const id = process.argv[2] || '01'
const base = process.env.DEV_URL || 'http://localhost:5173'
const chrome = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const outDir = 'social'
const frames = join(outDir, `frames-${id}`)
if (existsSync(frames)) rmSync(frames, { recursive: true })
mkdirSync(frames, { recursive: true })

const browser = await chromium.launch({ executablePath: chrome, args: ['--autoplay-policy=no-user-gesture-required', '--disable-gpu-vsync'] })
const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 })
await page.goto(`${base}/render.html?post=${id}`, { waitUntil: 'load', timeout: 120000 })
await page.waitForFunction(() => window.__render && window.__meta)
const meta = await page.evaluate(() => window.__meta)
await page.evaluate(() => window.__render.ready())
const total = Math.round(meta.duration * meta.fps)
const t0 = Date.now()
for (let i = 0; i < total; i++) {
  await page.evaluate((t) => window.__render.setTime(t), i / meta.fps)
  await page.screenshot({ path: join(frames, `${String(i).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 })
  if (i % 60 === 0) console.log(`quadro ${i}/${total} (${((Date.now() - t0) / 1000).toFixed(0)} s)`)
}
await browser.close()
const out = join(outDir, `${meta.name}.mp4`)
execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(meta.fps), '-i', join(frames, '%05d.jpg'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: 'inherit' })
console.log('pronto:', out)
