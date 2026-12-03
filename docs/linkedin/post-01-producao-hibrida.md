# Post 01 — Produção híbrida (piloto da série “O que dá para fazer”)

**Vídeo final (v3, making-of):** `social/post-01-producao-hibrida-com-audio.mp4` — 4:5, 22,5 s, −15 LUFS.
- Capa (quadro 0): foto do resultado + “BASTIDORES · 01 / ESTA FÁBRICA NÃO EXISTE.” — risco vermelho cruza “não existe” no momento em que a voz diz “existe”, com impacto sonoro.
- 2,3 s: a onda “rebobina” para a captação no monitor (REC, timecode, cantoneiras de câmera) — “Bastidor: gravado num estúdio, com fundo verde”.
- 5,3 s: breakdown em camadas 3D — 01 Captação real · 02 Recorte · 03 Cenário com IA · 04 Luz + integração —, cada camada entra na palavra dita; depois se fundem no resultado.
- 10,5 s: resultado em câmera lenta; a câmera sai do ator e desliza para a linha de produção — “Parece filmado na indústria.” / “Sem parar a produção.”
- 14,7 s: “Para: Vídeo institucional · Treinamento · Lançamento” (cada item na palavra dita) → 18,3 s assinatura.
- O ator aparece sempre como material de bastidor (monitor, camadas, câmera lenta, enquadramento saindo dele): a voz é do narrador, sem conflito de sincronia labial.
- Texto cinético letra a letra (máscara + cascata) em todas as frases.
Locução (voD): “Essa fábrica não existe. O ator foi gravado num estúdio, com fundo verde. Aí entra o trabalho: recorte, cenário criado com inteligência artificial, luz e integração. O resultado parece uma gravação na indústria, sem parar nenhuma linha de produção. Pra vídeo institucional, treinamento, lançamento. Eu sou Rodrigo Freitas. Ideias em movimento.”
Novo material: plate limpo da fábrica sem a pessoa (GPT Image 2.6, edição) para a camada 03.
**Material:** take de 15 s em 1080p (Kling 3.0 Turbo, 30 créditos) falando para a câmera; a versão em chroma foi composta localmente a partir de um recorte da pessoa (Higgsfield Video Background Remover, 1 crédito) sobre fundo verde com marcas de rastreamento — sincronia exata quadro a quadro. Tentativas com FLUX Video Edit em 15 s e em trechos de 5 s trocaram o fundo só no final do clipe (60 créditos gastos sem uso). Arquivos em `assets-src/video/post01-*.mp4` (fora do Git).
**Gerar de novo:** `npm run dev` e, em outro terminal, `npm run render:post 01` (ajustes de texto/tempo em `src/render/Post01.tsx`).

## Texto do post (sugestão)

Esta fábrica não existe.

O plano acima foi gravado num estúdio com fundo verde.
O resto — a fábrica, a luz, a integração — veio de direção + inteligência artificial.

Para quem faz vídeo institucional, treinamento ou lançamento, isso muda a conta:
você não precisa parar a operação, deslocar equipe nem montar cenário para ter uma imagem à altura da sua empresa.

O que não muda é o que sempre fez diferença: roteiro, enquadramento, luz e ritmo.
A IA amplia. A direção decide.

Este é o primeiro de uma série curta mostrando, na prática, o que dá para fazer hoje — de pequenos comércios a grandes indústrias.

Qual seria o “cenário impossível” da sua empresa?

*Pessoa e cenário gerados com IA para demonstração.*

#direçãocriativa #produçãoaudiovisual #inteligênciaartificial #vídeoinstitucional #comunicaçãocorporativa

## Dicas de publicação
- Suba o vídeo nativo (não link do YouTube) — o LinkedIn prioriza vídeo nativo e toca sem som: as legendas já estão na tela.
- Primeira linha do texto = o gancho do vídeo (aparece antes do “ver mais”).
- Coloque o link do portfólio no primeiro comentário, não no texto.
- Melhor janela costuma ser terça a quinta, 8h–10h.

## Próximos da série
| # | Tema | Gancho |
|---|---|---|
| 0 | Manifesto | Nunca foi tão fácil criar. Nunca foi tão difícil ser diferente. |
| 2 | Transformar espaços (FOOH) | O extraordinário pode começar na fachada da sua empresa. |
| 3 | Personagem de marca | Algumas marcas são reconhecidas. Outras são lembradas. |
| 4 | Uma ideia, muitos formatos | Produzir mais não deveria significar comunicar pior. |
| 5 | Comunicação que responde | Sua empresa não precisa só falar. Pode conversar. |
| 6 | O público entra na história | Assistir a uma mensagem ≠ fazer parte dela. |
| 7 | Bastidores | Este site inteiro é uma demonstração. |
