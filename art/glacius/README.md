# Glacius · referência 01

![Glacius de frente, perfil e costas](v1.png)

Casco de Cristal Boreal · Maré · Bastião · 3★

| Parte | Cor base | Acabamento |
| --- | --- | --- |
| Cabeça e membros | #06b6d4 | Acetinado com brilho amplo |
| Focinho, barriga e mãos | #e0f2fe | Fosco frio |
| Prisma, punhos e espigões | #38bdf8 | Facetas opacas com reflexos ciano |
| Aro e guarnições | #fbbf24 | Ouro polido |

**Geometria** — Casco convexo azul-safira (#0284c7) com cinco cristais em leque. Usar as costas para contar as pontas e o perfil para definir a profundidade. Os três fragmentos em órbita são efeitos à parte.

**Textura** — Linhas do ventre, narinas e dobras dos dedos.

## Modelo 3D

A geometria do jogo vem do projeto "Glacius" no 3D Builds (artefato privado: https://claude.ai/artifact/BkhLHVrZ4dMJF8FAbxBH2c). A receita [3d/pecas.mjs](3d/pecas.mjs) define camadas, peças móveis e pinturas, e o script [montar.mjs](../kitsune_sol/3d/montar.mjs) gera src/game/glaciusMesh.ts. Não edite esse arquivo à mão: mude o projeto no 3D Builds e rode o script de novo.

Os olhos felizes (vitória), tontos (queda) e cansados (vida baixa) vêm do projeto "Rostos dos heróis" (artefato privado: https://claude.ai/artifact/5yb3pyQwYRmVJGpQTEDWCz), com receita comum em [../rostos/3d/rosto.mjs](../rostos/3d/rosto.mjs). O montar.mjs recebe a exportação dele como terceiro arquivo.
