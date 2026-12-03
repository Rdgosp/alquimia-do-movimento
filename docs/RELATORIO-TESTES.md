# Relatório de testes — 28/11/2026

## Automatizados
`npm test` → **14 testes, todos passando** (Vitest):
- matemática da continuidade (`seg`, `pulse`, `lerpRect`, Fibonacci);
- construção áurea (quadrados em razão φ, polo dentro do retângulo);
- geometria das passagens (vitrine mantém 1,59 e cabe na tela em 1440×900, 1920×1080 e 375×812; moldura envolve o personagem; tela 9:19,5);
- contratos (toda transição liga cenas consecutivas com intervalo válido; keyframes do mundo só usam chaves conhecidas);
- assistente (fluxo de qualificação de evento, intenções por palavra-chave, fallback, todas as opções apontam para nós existentes);
- briefing de contato (contém necessidades e dados digitados, não contém telefone/e-mail inventados).

`npm run build` → tipagem estrita sem erros; build em ~0,7 s; **JS 324 KB (105 KB gzip)**, CSS 40 KB (9,6 KB gzip), fontes locais ~250 KB; `dist/` total 657 KB.

## Inspeção visual e funcional (navegador embutido, Chromium)
Feita com a ferramenta `__am.go(cena, progresso)` para congelar pontos intermediários de cada transição.

**Desktop 1440×900** — verificados os estados intermediários de: abertura; colapso do texto na linha; ponto de luz; lente com refração e onda confinada; construção áurea + linha de visada; ritmo uniforme → Fibonacci; dados → relevo quente; grade; ruptura; formação e abertura da íris; chroma → cenário; quadro → vitrine (encaixe exato); recuo da fachada; letreiro extrudado; xícara; vapor → vinco; 5 estágios do personagem; personagem → fotograma (encaixe exato com a cena 04); timeline → 6 formatos; vertical → celular; chat; tela → tabuleiro; jogo; pulso; trajetória com harmônicos; revelação; contato. Capturas em `docs/screenshots/`.

**Interações testadas:**
- Chat: botões (evento → 20 a 80 → este mês → resumo) e texto livre (“que horas vocês abrem?” → horários). ✅
- Jogo: clique real do mouse sobre o tabuleiro 3D (hit-test correto com transformações), caminho BFS, coleta dos 3 grãos, mensagem final e cupom. Teclado (setas) implementado com tabindex itinerante. ✅
- Navegação: menu, painel Soluções (6 itens) → salto para a experiência correta (HUD confirma a cena); CTA “Quero um personagem” → contato com a necessidade pré-selecionada e briefing atualizado. ✅
- Modo estático (“Reduzir movimento”): cenas em fluxo normal de 100vh, estados resolvidos, onda calma; preferência salva. Ativado automaticamente com `prefers-reduced-motion`. ✅
- Build de produção servido (`vite preview`): sem erros de console. ✅

**Mobile 375×812 (emulação)** — abertura, Ato II, ruptura, Exp01–06, trajetória e contato inspecionados; ajustes feitos (painel comercial compacto, chat e jogo ganham a tela quando a interação começa, onda reposicionada na trajetória).

## Problemas encontrados e corrigidos durante a inspeção
- 1ª cena invisível no carregamento (limite `>` vs `>=`). 
- Estado do mundo dependia do caminho percorrido (keyframes parciais herdavam o estado atual) → agora resolvido por acumulação ordenada: depende só da posição.
- Colapso do texto do Ato I quebrava linhas (letter-spacing) → trocado por transformação sem reflow.
- Captação verde aparecia antes de a íris fechar → janelas de pré-roll e máscara ajustadas.
- Caos do Ato III saturado demais → intensidade reduzida, verde ácido raro.
- Sobreposições de texto com a onda/peças (trajetória, revelação, notas das cenas 04/05) → reposicionadas.
- Duplo plano na passagem celular → tabuleiro → celular sai antes de o tabuleiro entrar.
- Saltos longos pela navegação atravessavam toda a jornada em alta velocidade → corte com fade.

## Não testado (limitações desta rodada)
- **Dispositivos reais** (iOS Safari, Android Chrome) — apenas emulação de viewport. Pontos a observar: `100svh`, barra de endereço dinâmica, desempenho do shader em GPUs modestas, teclado virtual no chat.
- **Firefox e Safari desktop** — não executados. Recursos sensíveis: `color-mix()`, container queries (`cqh`), `inert`, `preserve-3d` em pilhas profundas.
- **Leitores de tela** reais (NVDA/VoiceOver) — a estrutura semântica, `aria-live`, `aria-hidden`/`inert` nas cenas inativas foi implementada, mas não validada com usuário.
- **Fallback sem WebGL** — o caminho Canvas 2D foi implementado, mas não foi forçado num navegador sem WebGL.
- **Som** — o motor WebAudio compila e é acionado por gesto; a audição não foi verificada nesta sessão.
- O painel do navegador ficou em segundo plano em parte da sessão, o que reduz a taxa de quadros; medições de FPS não são representativas.

## Revisão de clareza e legibilidade — 28/11/2026
Motivação: a primeira versão tinha informação demais competindo ao mesmo tempo e textos que se confundiam com o fundo.

Corrigido e verificado no navegador (1440×900 e 375×812):
- **Bug de sobreposição no mobile:** os painéis de texto das experiências 05 e 06 ficavam visíveis (escuros, sem conteúdo) por cima de outras cenas, apagando textos — inclusive o nome e os botões da abertura. Causa: `visibility: visible` explícito sobrescrevia a cena oculta. Agora herdam a visibilidade da cena.
- **A onda não passa mais por trás de textos:** reposicionada na abertura (entre o título e a identificação), na ruptura (abaixo do texto) e na trajetória (entre a introdução e a lista).
- **Zonas de leitura:** um escurecimento suave (não um card) atrás do texto comercial das experiências e das frases da ruptura.
- **Contraste:** texto secundário de 62% → 80% de opacidade; tamanho mínimo de textos técnicos subiu (≈0,66–0,74 rem); trajetória com itens inativos legíveis (38%); HUD e rótulos maiores.
- **Menos elementos simultâneos:** painel comercial reduzido a 5 níveis (o que é → provocação → o que faz → para quem → ação); chips de aplicações viraram uma linha “Para: …”; removidos números e engrenagem do instrumento óptico, rótulos da construção áurea, notas de manifesto das cenas 04/05, texto repetido do jogo e a lista de 15 passos da revelação; ruptura com cores mais contidas; fileiras fantasmas da abertura mais discretas.
- **Proposta de valor clara já na abertura:** linha nova “Vídeos, campanhas, personagens, atendimento e experiências interativas — direção criativa e IA para empresas de qualquer tamanho.”
- “A ruptura revela.” não quebra mais no meio da palavra no celular.

## Tela de abertura e jornada guiada — 28/11/2026
- Abertura exibida no primeiro acesso da sessão; “Assistir à jornada” fecha a tela e inicia a navegação automática; “Explorar no meu ritmo” e Esc fecham sem iniciar. ✅ (desktop e mobile)
- Barra de controles: “Próxima” avança de parada, a roda do mouse pausa (“Você assumiu o controle.”) e a página para de se mover, “Continuar” retoma, “✕” encerra e remove a barra. ✅
- 2 testes novos: paradas em ordem narrativa terminando no contato; tempo total de leitura entre 80 e 150 s.
- Limitação desta verificação: o navegador embutido estava com ~1,5 quadro/s, então o **ritmo real** (≈1,1 s por tela de deslocamento + tempos de leitura) não pôde ser avaliado aqui — vale assistir a jornada inteira num navegador normal e ajustar os tempos em `STOPS` se necessário.
