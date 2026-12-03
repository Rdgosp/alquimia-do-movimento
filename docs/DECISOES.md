# Decisões criativas e técnicas

## Criativas
1. **A onda como causa, não ornamento.** Ela apaga a repetição (I), entra na lente (II), rompe a grade (III), remove o chroma (IV·01), percorre a fachada (IV·02), volta como pulso do jogo e como soma de harmônicos (V), e silencia (VI). Quando não está visível, sua energia foi transferida para um objeto (vapor, vinco, fotograma, tela).
2. **Matemática que constrói.** φ aparece onde organiza algo real: razão entre frequências da onda, rotação dos anéis (engrenagem), construção que posiciona a lente, ritmo de Fibonacci, proporção do corpo do personagem (1:φ), proporção da vitrine (≈1,59), escala tipográfica (16·φⁿ), divisão 61,8/38,2 entre demonstração e texto.
3. **O antagonista é visível.** “CONTEÚDO IGUAL” repetido em contorno fantasma — a comunicação previsível — é a primeira coisa que a onda destrói.
4. **Caos com lógica.** A ruptura não usa partículas aleatórias: o deslocamento de cada módulo é o seno da sua distância ao front de onda. Parece caótico, mas é determinístico e reversível.
5. **Uma marca fictícia (MARÉ — torrefação & café) atravessa as seis demonstrações** para provar integração (filme → fachada → mascote → campanha → atendimento → jogo). A versatilidade aparece nas listas de aplicações, nas soluções e no texto (lojas, restaurantes, agências, grandes marcas). Recomendação: na próxima rodada, acrescentar uma segunda marca de outro segmento (ver Evolução).
6. **Demonstração antes da argumentação.** Cada afirmação do Ato II tem sua prova visual; nenhum texto diz que o profissional é extraordinário. A revelação lista a cadeia que o visitante acabou de atravessar.
7. **Honestidade de material.** Tudo que é placeholder, fictício ou simulado está rotulado na interface. Nenhum cliente, depoimento, número ou contato foi inventado.
8. **O silêncio como clímax.** O Ato VI reduz a onda a uma linha quase imóvel depois do momento mais denso (trajetória com 8 harmônicos).

## Técnicas
- **Sem Three.js / React Three Fiber.** A onda é um único shader de tela cheia (WebGL1); Three.js adicionaria ~600 KB sem ganho visual para essa cena. Os objetos 3D (fachada, tabuleiro, celular) usam **CSS 3D**, que dá perspectiva real com custo mínimo e mantém HTML acessível e clicável. Se no futuro entrarem modelos GLB (personagem 3D, xícara), Three.js entra só na cena que precisar, carregado sob demanda.
- **Sem GSAP/ScrollTrigger e sem Lenis.** O controlador próprio (≈250 linhas) faz o que o projeto exige: progresso por cena, keyframes do mundo, inércia visual sem sequestrar a rolagem, pré/pós-roll, `inert` em cenas inativas, modo estático. Lenis foi descartado porque o brief proíbe scroll hijacking.
- **Palco fixo + espaçadores.** Uma única pista com palco `sticky` e camadas por cena: a próxima cena já existe por baixo durante a passagem — condição para continuidade sem cortes.
- **Passagens por geometria compartilhada** (`handoffRects.ts`): a cena de origem termina exatamente no retângulo em que a de destino começa (vitrine, personagem, fotograma, tela do celular). Apenas o vapor é medido em tempo real (sai de um espaço 3D).
- **Estado do mundo resolvido por posição.** Keyframes parciais são acumulados em ordem na medição — resultado idêntico ao rolar para frente, para trás ou ao chegar por link.
- **Desempenho:** pixel ratio limitado (1,5 desktop / 1 mobile), redução automática de resolução se o frame passar de ~24 ms, renderização suspensa com a aba oculta (rAF), callbacks só para cenas visíveis, perda de contexto WebGL tratada, fallback Canvas 2D.
- **Acessibilidade:** HTML semântico; cenas inativas com `inert` + `aria-hidden`; foco visível em verde ácido; navegação por teclado (menu, soluções, chat, jogo com setas, contato); `aria-live` no chat, jogo e status do contato; modo de movimento reduzido automático (`prefers-reduced-motion`) e manual, persistido.
- **Som opcional** procedural (WebAudio), ativado só por clique, com volume e desligamento.

## Limitações conhecidas
- Assets definitivos ainda não existem (ver `ASSETS.md`); a captação chroma e a fachada são ilustrações vetoriais.
- O assistente é uma máquina de estados: não é IA e diz isso.
- Canais de contato não configurados → contato em modo demonstrativo (copia o briefing).
- Marcas da trajetória: espaço reservado vazio até haver autorização.
- Testado em Chromium (desktop e emulação mobile). Safari/Firefox e dispositivos reais pendentes.
- A pista total é longa (~33 telas no desktop). A navegação objetiva e o painel Soluções compensam, mas vale medir a taxa de conclusão com analytics.
- `color-mix()` e container queries exigem navegadores de 2023+.

## Recomendações de evolução
1. **Produzir A-01 e A-02** (captação chroma e fachada) — maior salto de percepção de qualidade.
2. **Segunda marca fictícia** de outro segmento (ex.: clínica, loja de moda ou indústria) com um seletor discreto nas experiências 02 e 05, para reforçar versatilidade.
3. **IA real no assistente** via função serverless (Cloudflare Workers/Pages Functions) com a chave **somente no servidor**; o front mantém o rótulo e um fallback para a máquina de estados.
4. **Formulário com envio real** (Formspree, Web3Forms ou Worker + e-mail) quando os canais forem definidos.
5. **Personagem 3D (GLB)** com Three.js carregado só na cena 03.
6. **Sequências pré-renderizadas** controladas pela rolagem para letreiro e xícara (A-03/A-04).
7. **Analytics sem cookies** (Plausible/Umami/Cloudflare Web Analytics) para medir alcance de cada ato e uso dos CTAs.
8. **Versão em inglês** (o conteúdo já está centralizado em um arquivo).
9. Testes visuais automatizados (Playwright) nos pontos de progresso usados nesta inspeção.
