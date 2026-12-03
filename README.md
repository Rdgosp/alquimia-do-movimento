# Alquimia do Movimento — Rodrigo Freitas

Experiência digital autoral de **Rodrigo Freitas — Direção Criativa & Inteligência Artificial**.
Um plano-sequência controlado pela rolagem: a onda (símbolo autoral) atravessa sete atos e seis demonstrações comerciais, e cada cena nasce da anterior.

> “Isto não era uma apresentação. Era uma demonstração.”

## Executar localmente

Requisitos: Node 20+ (testado com Node 26).

```powershell
npm install
```

```powershell
npm run dev
```

Abra `http://localhost:5173`. Outros comandos:

| comando | o que faz |
| --- | --- |
| `npm run build` | checagem de tipos + build de produção em `dist/` |
| `npm run preview` | serve o `dist/` em `http://localhost:4173` |
| `npm test` | testes unitários (Vitest) da lógica de continuidade, geometria, chatbot e briefing |

Ferramenta de inspeção (só em `npm run dev`): no console do navegador, `__am.go('exp02', 0.5)` posiciona a jornada em qualquer ponto de qualquer cena.

## Tela de abertura e jornada guiada

Ao abrir o site (no topo, sem link direto), uma tela de abertura explica a experiência e oferece duas formas de navegar:

- **Assistir à jornada** — a página avança sozinha pelas cenas, com pausas de leitura (~2 min). Controles no canto (no celular, no topo): pausar/continuar, próxima, sair. Qualquer gesto do visitante (rolar, tocar, setas, clicar numa demonstração) pausa a jornada; “Continuar” retoma de onde ele estiver.
- **Explorar no meu ritmo** — rolagem livre e menu.

A jornada pode ser iniciada a qualquer momento pelo botão **▶ Jornada guiada** no topo (ou no menu do celular). A abertura aparece uma vez por sessão do navegador.
Paradas e tempos de leitura: [`src/components/tour.ts`](src/components/tour.ts) (`STOPS`). Textos: `intro` e `tourCopy` em `content.ts`.

## Editar conteúdo

**Todos os textos estão em [`src/content/content.ts`](src/content/content.ts)** — manifesto, atos, experiências, aplicações, trajetória, contato.

- **Canais de contato**: preencha `contact.email`, `contact.whatsapp` (só dígitos com DDI), `instagram`, `linkedin`. Enquanto estiverem vazios, o contato funciona em **modo demonstrativo** (gera e copia o briefing, e diz isso na tela). Com WhatsApp configurado, o botão principal abre a conversa com o briefing pronto; com e-mail, abre o cliente de e-mail.
- **Marcas da trajetória**: `trajectory.brands` — preencha apenas com marcas autorizadas. Use `relation: 'via'` + `via: 'Nome da produtora'` quando a colaboração foi intermediada.
- **Ordem e duração das cenas**: [`src/continuity/scenes.ts`](src/continuity/scenes.ts) (`len` em alturas de tela).

## Publicar (hospedagem estática gratuita)

O build é 100% estático (`dist/`), com `base: './'` — funciona na raiz de um domínio ou num subcaminho.

**Cloudflare Pages** (recomendado): conecte o repositório → *Build command* `npm run build` → *Output directory* `dist` → *Node version* 20+. Domínio próprio opcional.

**GitHub Pages**: rode `npm run build` e publique o conteúdo de `dist/` (por exemplo com a action oficial `actions/deploy-pages`, enviando `dist` como artefato). Verifique se o uso comercial está de acordo com os termos do GitHub Pages para o seu caso.

**Netlify / Vercel**: mesmo build command e pasta `dist`.

Nada é publicado automaticamente. Não há chaves de API, serviços pagos ou backend obrigatório.

## Arquitetura

```
src/
  content/content.ts        textos e dados editáveis (único lugar)
  continuity/
    controller.ts           CONTROLADOR DE CONTINUIDADE: rolagem nativa → progresso por cena + estado do mundo
    scenes.ts               mapa do plano-sequência (ordem, duração, pré/pós-roll, estado estático)
    transitions.ts          CONTRATOS de transição (causa, objeto transferido, intervalo, reverso, mobile, assets)
    handoffRects.ts         geometria compartilhada das passagens (o fim de uma cena = o início da próxima)
    math.ts / useScene.tsx  utilitários e hook de assinatura
  world/                    Camadas 01–02: atmosfera + onda (shader WebGL, fallback Canvas 2D, qualidade adaptativa)
  scenes/                   Camadas 03–05: um componente por ato/experiência
  components/               Camada 06: navegação, soluções, contato, chatbot (máquina de estados), barramento
  audio/sound.ts            som opcional procedural (WebAudio), nunca automático
  styles/                   tokens, layout, cenas, interface
tests/                      Vitest
docs/                       storyboard, inventário de assets, testes, decisões, screenshots
```

Princípios técnicos:
- **Sem scroll hijacking.** A rolagem é nativa; o controlador só lê a posição e aplica inércia na imagem.
- **Tudo é função da posição.** Rolagem inversa, navegação direta, recarregar no meio e redimensionar funcionam por construção.
- **O universo não é desmontado.** A onda (WebGL) é persistente; as cenas são camadas num palco fixo, visíveis apenas no seu intervalo (com `inert` fora dele).
- **Dependências mínimas:** React, Vite, TypeScript e fontes locais (@fontsource: Anton, Instrument Serif, JetBrains Mono). WebGL puro, sem Three.js; animação sem GSAP (ver `docs/DECISOES.md`).

## Documentação

- [`docs/STORYBOARD.md`](docs/STORYBOARD.md) — a cadeia causal, cena a cena
- [`docs/ASSETS.md`](docs/ASSETS.md) — inventário de produção (o que é placeholder e como produzir)
- [`docs/RELATORIO-TESTES.md`](docs/RELATORIO-TESTES.md) — o que foi testado e o que não foi
- [`docs/DECISOES.md`](docs/DECISOES.md) — decisões criativas e técnicas, limitações, evolução
- [`docs/screenshots/`](docs/screenshots/) — capturas da inspeção visual
