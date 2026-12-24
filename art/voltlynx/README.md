# Voltlynx · referência 02

![Voltlynx de frente, perfil e costas](v2.png)

Lince do Relâmpago Áureo · Faísca · Caçador · 4★

| Parte | Cor base | Acabamento |
| --- | --- | --- |
| Pelagem e flancos | #ffb51d | Pelo âmbar fosco |
| Bochechas, patas e orelhas internas | #fff1da | Pelo creme difuso |
| Pincéis das orelhas e raios | #371d33 | Pelo escuro fosco, sem relevo nas marcas |
| Traje, braçadeiras e botas | #323147 | Tecido e couro azul-escuros |
| Prisma e cauda | #29caff | Cristal com emissão baixa |
| Juba e ponta da cauda | #ffdd00 | Amarelo com reflexos em faixas |

**Geometria** — Duas orelhas com pincéis escuros e uma cauda em zigue-zague voltada à esquerda do lince. Manter a cauda atrás do cotovelo e a juba acima do prisma.

**Textura** — Manter os raios da testa e das bochechas. Na nuca, pintar um único raio vertical centralizado. De perfil, deixar a pelagem atrás da orelha lisa.

## Modelo 3D

A geometria do jogo vem do projeto "Voltlynx" no 3D Builds (artefato privado: https://claude.ai/artifact/NxmLq5dYiLrpswisUnTtvt). A receita [3d/pecas.mjs](3d/pecas.mjs) define camadas, peças móveis e pinturas, e o script [montar.mjs](../kitsune_sol/3d/montar.mjs) gera src/game/voltlynxMesh.ts. Não edite esse arquivo à mão: mude o projeto no 3D Builds e rode o script de novo.

Os olhos felizes (vitória), tontos (queda) e cansados (vida baixa) vêm do projeto "Rostos dos heróis" (artefato privado: https://claude.ai/artifact/5yb3pyQwYRmVJGpQTEDWCz), com receita comum em [../rostos/3d/rosto.mjs](../rostos/3d/rosto.mjs). O montar.mjs recebe a exportação dele como terceiro arquivo.
