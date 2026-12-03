/** Prévia rápida: captura alguns instantes de um post. Uso: node scripts/snap-post.mjs 02 pasta 0 2.5 7 ... */
import { chromium } from 'playwright-core'
const [id, dir, ...times] = process.argv.slice(2)
const chrome = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const browser = await chromium.launch({ executablePath: chrome })
const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } })
await page.goto(`http://localhost:5173/render.html?post=${id}`, { waitUntil: 'load', timeout: 120000 })
await page.waitForFunction(() => window.__render)
await page.evaluate(() => window.__render.ready())
for (const t of times) {
  await page.evaluate((t) => window.__render.setTime(t), Number(t))
  await page.screenshot({ path: `${dir}/s-${t}.jpg`, type: 'jpeg', quality: 80 })
}
await browser.close()
