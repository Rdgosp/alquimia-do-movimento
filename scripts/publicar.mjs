// Publica o site no GitHub Pages: gera o build e envia a pasta dist para o ramo gh-pages.
// Uso: npm run publicar
import { execSync } from 'node:child_process'
import { mkdtempSync, cpSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const run = (cmd, cwd) => execSync(cmd, { cwd, stdio: 'inherit' })
const out = (cmd) => execSync(cmd).toString().trim()

run('npm run build')
const remote = out('git remote get-url origin')
const name = out('git config user.name')
const email = out('git config user.email')
const dir = mkdtempSync(join(tmpdir(), 'pages-'))
cpSync('dist', dir, { recursive: true })
writeFileSync(join(dir, '.nojekyll'), '')
run('git init -q -b gh-pages', dir)
run(`git -c user.name="${name}" -c user.email="${email}" add -A`, dir)
run(`git -c user.name="${name}" -c user.email="${email}" commit -q -m "Publica o site (build)"`, dir)
run(`git push -q -f ${remote} gh-pages`, dir)
console.log('\nPublicado. Em 1–2 minutos: https://rdgosp.github.io/alquimia-do-movimento/')
