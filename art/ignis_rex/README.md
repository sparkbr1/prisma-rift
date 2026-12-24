# Ignis Rex · referência 01

![Ignis Rex de frente, perfil e costas](v1.png)

Fênix Imperial da Coroa · Chama · Caçador · 5★

| Parte | Cor base | Acabamento |
| --- | --- | --- |
| Crista, asas e armadura | #dc2626 | Vermelho com sombra vinho |
| Face, gola e garras das mãos | #fef3c7 | Creme fosco |
| Aro solar e pontas das penas | #f97316 | Emissão baixa no aro e pontas em degradê |
| Prisma, bico, chifres e botas | #fbbf24 | Facetas no prisma e reflexo metálico nas placas |

**Geometria** — Dois chifres ladeiam a crista. Articular as duas asas separadamente dos braços. A faixa laranja vertical no perfil é o aro solar visto de lado. Sem cauda.

**Textura** — Transições de fogo nas penas, sobrancelhas e linhas dos dedos.

## Modelo 3D

A geometria do jogo vem do projeto "Ignis Rex" no 3D Builds (artefato privado: https://claude.ai/artifact/7ogytbiG8zy3ZAw24qL58N). A receita [3d/pecas.mjs](3d/pecas.mjs) define camadas, peças móveis e pinturas, e o script [montar.mjs](../kitsune_sol/3d/montar.mjs) gera src/game/ignisRexMesh.ts. Não edite esse arquivo à mão: mude o projeto no 3D Builds e rode o script de novo.

Os olhos felizes (vitória), tontos (queda) e cansados (vida baixa) vêm do projeto "Rostos dos heróis" (artefato privado: https://claude.ai/artifact/5yb3pyQwYRmVJGpQTEDWCz), com receita comum em [../rostos/3d/rosto.mjs](../rostos/3d/rosto.mjs). O montar.mjs recebe a exportação dele como terceiro arquivo.
