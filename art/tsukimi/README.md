# Tsukimi · referência 01

![Tsukimi de frente, perfil e costas](v1.png)

Espírito Lunar de Safira · Maré · Tecelão · 5★

| Parte | Cor base | Acabamento |
| --- | --- | --- |
| Cabelo e quimono | #0284c7 | Safira com sombra azul profunda |
| Pelagem e espuma nas barras | #f0f9ff | Branco frio difuso |
| Prisma e pontas das orelhas | #67e8f9 | Cristal de brilho suave |
| Lua, faixa e bordas | #fbbf24 | Ouro acetinado |

**Geometria** — Duas orelhas longas, mangas em sino e saia dupla. Posicionar a lua crescente atrás dos ombros com abertura para cima. As quatro esferas orbitais entram apenas em movimento.

**Textura** — Interior rosado das orelhas, ondas do tecido e losangos das botas.

## Modelo 3D

A geometria do jogo vem do projeto "Tsukimi" no 3D Builds (artefato privado: https://claude.ai/artifact/LyQ3hkg8SasKfFc2GnK1S4). A receita [3d/pecas.mjs](3d/pecas.mjs) define camadas, peças móveis e pinturas, e o script [montar.mjs](../kitsune_sol/3d/montar.mjs) gera src/game/tsukimiMesh.ts. Não edite esse arquivo à mão: mude o projeto no 3D Builds e rode o script de novo.

Os olhos felizes (vitória), tontos (queda) e cansados (vida baixa) vêm do projeto "Rostos dos heróis" (artefato privado: https://claude.ai/artifact/5yb3pyQwYRmVJGpQTEDWCz), com receita comum em [../rostos/3d/rosto.mjs](../rostos/3d/rosto.mjs). O montar.mjs recebe a exportação dele como terceiro arquivo.
