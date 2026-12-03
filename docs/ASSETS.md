# Inventário de produção artística

Estado atual: **todas as imagens são procedurais (SVG/CSS/WebGL) e funcionam como placeholders de alta fidelidade conceitual.** Os mecanismos de transformação já existem; os assets definitivos entram trocando a camada indicada, sem reconstruir a arquitetura. Os placeholders estão identificados na interface (“Placeholder ilustrativo”, “marca fictícia”, “demonstração”).

Convenção de pasta para os definitivos: `public/media/<id>/…` (servido estático). Estratégia de carregamento padrão: **lazy** — carregar quando a cena anterior atingir 50% (`preRoll` do controlador já indica a janela), com pôster leve primeiro.

| ID | Cena | Função narrativa | Função comercial | Tipo | Resolução / proporção | Transparência / camadas | Estado inicial → final | Duração / movimento | Iluminação | Dependências | Onde trocar |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **W-01** Onda | todas | símbolo autoral; causa os acontecimentos | identidade | shader GLSL (pronto) | tela | — | linha → ponto → lente → caos → atmosfera → harmônicos → silêncio | contínuo | própria | — | `src/world/` (definitivo) |
| **A-01a** Captação chroma | Exp01 | o “real” antes da transformação | produção híbrida | vídeo 4K ProRes 4444 → WebM/HEVC com alfa, ou sequência PNG/WebP com alfa | 16:10 e 9:16 (mobile), pessoa centralizada | **alfa** da pessoa (chave pronta) + plate com verde | pessoa em fundo verde → recortada | 6–8 s, loop sutil (respiração, olhar) | 5600K, key lateral esquerda, rim forte para separar | A-01b | `HybridFrame.tsx` → grupo “PESSOA” e “FUNDO CHROMA” |
| **A-01b** Cenário virtual | Exp01 | o mundo que a IA expande | cenários virtuais | still/vídeo gerado (IA) + grading | 16:10, 3 camadas de profundidade (fundo, meio, chão) | camadas separadas p/ parallax | ausente → profundidade | parallax via rolagem | pôr do sol latão/cobre, sol no eixo da pessoa | A-01c | grupo “CENÁRIO VIRTUAL” |
| **A-01c** Passe de relight | Exp01 | luz do cenário tocando a pessoa | qualidade de integração | vídeo/PNG com alfa (máscara da pessoa) | igual A-01a | alfa | 0 → 85% | sincronizado ao key | quente lateral + acid de recorte | A-01a | grupo `relight` |
| **A-02** Fachada real | Exp02 | espaço comercial reconhecível | FOOH / comércio local | foto RAW ou plate de vídeo estático | 3:2 a 16:9; **vitrine em proporção ~1,59** | camadas: parede, vitrine (tela), toldo, porta, calçada | dessaturada → graduada | câmera parada (o recuo é digital) | dia nublado ou fim de tarde | A-03, A-04 | `Exp02.tsx` → `.e2-surface` (fundo) mantendo os retângulos |
| **A-03** Letreiro 3D | Exp02 | o espaço ganha volume | motion/VFX | render 3D (sequência PNG alfa, 24–48 quadros) ou glTF leve | casar com a perspectiva da A-02 | alfa | plano → extrudado 14 camadas | controlado pela rolagem (frame = progresso) | latão polido | A-02 | `.e2-sign` |
| **A-04** Xícara gigante + vapor | Exp02→03 | o objeto que emerge; o vapor vira traço | produto em escala | render 3D sequência alfa + **curva do vapor em SVG** (manter `S_CURVE`) | — | alfa | emerge do telhado | 30–40 quadros | luz da fachada | C-01 | `.e2-cup` (o path S deve continuar SVG para a passagem) |
| **C-01** Personagem “Grão” | Exp03–06 | identidade viva | mascotes | vetor (atual) → 3D (GLB) ou animação 2D Rive/Lottie | viewBox 400×500 | camadas: traço, estrutura, volume, matéria, rosto | 5 estágios | idle (respirar, piscar), aceno, pulo | key 3/4 esquerda | — | `Mascot.tsx` (manter o vinco = `S_CURVE`) |
| **D-01…D-06** Peças de campanha | Exp04 | uma ideia, muitos formatos | sistema de conteúdo | layouts finais (PNG/WebP) ou vídeos curtos | 16:9, 9:16, 1:1, 4:5, 4:5, banner 3,2:1 | — | quadro da timeline → peça | — | — | C-01 | `FormatCard.tsx` |
| **T-01** Timeline | Exp04 | o fotograma pertence a uma montagem | edição | 7 quadros do filme D-01 (stills) | proporção do fotograma (~0,83) | — | — | cabeçote pela rolagem | — | D-01 | `.e4-frame` |
| **G-01** Tabuleiro | Exp06 | o público entra | gamificação | ilustração/tiles (SVG ou textura 1024²) | 1:1, 7×7 | obstáculos com alfa | — | — | rasante latão | C-01 | `.e6-tile`, `.e6-block` |
| **S-01…S-06** Som | todas | ressonância narrativa | — | stems OGG/MP3 (loops sem emenda) | 48 kHz | — | água (I), mecanismo (II), ruptura grave (III), estúdio (IV·01), rua (IV·02), silêncio (VI) | loops 20–40 s | — | — | `src/audio/sound.ts` (hoje síntese procedural) |
| **B-01** Marcas | Ato V | credibilidade | confiança | logos SVG monocromáticos | altura 44 px | — | — | — | — | **autorização** | `content.ts → trajectory.brands` |
| **P-01** Foto/vídeo de Rodrigo (opcional) | Ato V / contato | humanizar | confiança | foto P&B ou vídeo curto | 4:5 | — | — | — | — | — | a definir |

## Especificação de captação — A-01 (prioridade 1)
- Fundo verde uniforme, 2 m de distância do talento, luz de fundo separada.
- Talento em plano médio (cintura para cima), olhando levemente para a esquerda do quadro (direção do sol do cenário).
- Key 45° esquerda, rim/contra forte à direita (será recolorido para latão), fill baixo. Sem spill no rosto.
- 4K 25/24 fps, 10 bit, shutter 1/50, ISO nativo. 8 s de ação mínima: respirar, levantar o olhar, leve sorriso.
- Entregar: plate original + matte (alfa) + versão vertical 9:16 reenquadrada.

## Especificação — A-02 (prioridade 1)
- Uma fachada real **autorizada** (loja, café ou restaurante parceiro) ou cenografia. Câmera a ~1,6 m, perspectiva de 2 pontos com fuga à direita (ângulo ~24°), vitrine visível à esquerda.
- Fotografar também a vitrine frontal (para o início colado na vitrine).
- Se for de um negócio real, confirmar autorização de uso da imagem e da marca antes de publicar.

## Gerado com IA (Higgsfield) — versão 2, direção realista (28/11/2026)
A primeira rodada (estética ilustrada) foi descartada por não comunicar com empresas. Nova direção: fotografia publicitária realista, uma marca por segmento.
Arquivos WebP em `public/media/` (mapa em `src/content/media.ts`); originais em `assets-src/higgsfield-v2/` (fora do Git).
| ID | Arquivo | Modelo | Segmento / uso |
|---|---|---|---|
| A-01a | a01-chroma.webp | Soul 2.0 | Indústria — diretor gravando em chroma (antes) |
| A-01c | a01-composicao.webp | GPT Image 2.6 (edição da A-01a) | Indústria — mesmo plano dentro da fábrica (depois); vitrine da Exp02 |
| A-02a | a02-fachada.webp | GPT Image 2.6 | Café/varejo — fachada real da MARÉ (antes) |
| A-02b | a02-fachada-fooh.webp | GPT Image 2.6 (edição da A-02a) | Café/varejo — intervenção FOOH “maré de café” (depois) |
| C-01 | c01-grao.webp | GPT Image 2.6 (transparente) | Mascote premium — Exp03 render final, Exp04, Exp06 |
| D-01/02 | d01-kv-16x9 / d02-kv-9x16 | GPT Image 2.6 (refs C-01 + A-02a) | Campanha MARÉ — Exp04/05 |
Pessoas, fachada e marcas são fictícias e rotuladas como demonstração. Observação: a máquina de espresso ao fundo da fachada exibe um logotipo parecido com uma marca real; antes de publicar, vale um retoque (ou nova geração) para removê-lo.
Pendentes: chatbot (05) e jogo (06) ainda usam a marca de café — a proposta de “uma marca por segmento” sugere restaurante e varejo; vídeos e som.

### Vídeos (stills animados) — 28/11/2026
Gerados a partir das próprias fotos como primeiro quadro (a troca foto → vídeo não aparece). 5 s, 720p, sem áudio, H.264 em `public/media/*.mp4` (~2,5 MB no total). Originais em `assets-src/video/`.
| Arquivo | Modelo (custo) | Onde toca |
|---|---|---|
| a01-composicao.mp4 | Kling 3.0 Turbo (7,5 créditos) | Exp01, depois que a onda revela a fábrica — v2: o diretor olha para a câmera e caminha até ela (toca uma vez e para no último quadro) |
| a02-fachada-fooh.mp4 | Grok Video 1.5 Lite (5) | Exp02, depois que a onda revela a intervenção |
| d01-kv-16x9.mp4 | Kling 3.0 Turbo (7,5) | Exp04 peça “Filme 16:9” |
| d02-kv-9x16.mp4 | Kling 3.0 Turbo (7,5) | Exp04 peça vertical e tela do celular (Exp05) |
Testado também Grok Lite para a fábrica (5): empurrava demais a câmera; ficou o Kling. Total gasto em vídeo: 92,5 créditos (inclui a refação da fábrica).
Chroma em vídeo: `a01-chroma.mp4` é uma edição (FLUX 3 Video Edit, 15 créditos; a 1ª tentativa trocou só metade do clipe e foi refeita, +15) do próprio plano final da fábrica — mesmo movimento quadro a quadro. Os dois vídeos tocam sincronizados e a onda troca só o fundo. A fábrica voltou ao plano "falando" (o de caminhada ficou em assets-src). v3: foto refeita com olhar direto na câmera (GPT Image 2.6, edição) → Kling 3.0 Turbo falando para a câmera (7,5) → FLUX Video Edit para o chroma (15).
Passagem 01 → 02 refeita: o filme industrial não aparece mais na vitrine da cafeteria; no recuo, o enquadramento se transforma no próprio vidro da loja (recorte exato da foto).
Reprodução: só com a cena visível (`src/components/videoManager.ts`); com movimento reduzido fica o pôster.
