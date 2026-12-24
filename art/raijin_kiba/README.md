# Raijin Kiba · referência 01

![Raijin Kiba de frente, perfil e costas](v1.png)

Lobo-Trovão Guardião · Faísca · Bastião · 5★

| Parte | Cor base | Acabamento |
| --- | --- | --- |
| Juba, cinto e braçadeiras | #eab308 | Dourado com sombra ocre |
| Pelagem, ombreiras e cauda | #1e3a5f | Pelo fosco e placas acetinadas |
| Prisma e faces dos tambores | #fde047 | Facetas no peito e emissão leve nos discos |
| Aro e frisos | #fbbf24 | Ouro polido |

**Geometria** — Duas orelhas, uma cauda e seis tambores no aro vertical. Distribuir três por lado, sobrepostos aos pares no perfil. Deixar folga entre as ombreiras e os discos inferiores.

**Textura** — Raios nas bochechas e nas duas faces dos tambores, além das divisões do cinto.

## Modelo 3D

A geometria do jogo vem do projeto "Raijin Kiba" no 3D Builds (artefato privado: https://claude.ai/artifact/2cfHPZjmRKXzDaJYiBgBNQ). A receita [3d/pecas.mjs](3d/pecas.mjs) define camadas, peças móveis e pinturas, e o script [montar.mjs](../kitsune_sol/3d/montar.mjs) gera src/game/raijinKibaMesh.ts. Não edite esse arquivo à mão: mude o projeto no 3D Builds e rode o script de novo.

Os olhos felizes (vitória), tontos (queda) e cansados (vida baixa) vêm do projeto "Rostos dos heróis" (artefato privado: https://claude.ai/artifact/5yb3pyQwYRmVJGpQTEDWCz), com receita comum em [../rostos/3d/rosto.mjs](../rostos/3d/rosto.mjs). O montar.mjs recebe a exportação dele como terceiro arquivo.
