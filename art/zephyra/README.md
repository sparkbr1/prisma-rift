# Zephyra · referência 01

![Zephyra de frente, perfil e costas](v1.png)

Sílfide dos Ventos Altos · Brisa · Tecelão · 3★

| Parte | Cor base | Acabamento |
| --- | --- | --- |
| Cabelo e túnica | #10b981 | Fosco com sombras verde-pinho |
| Lenço e penas | #ecfdf5 | Luz difusa fria |
| Raízes das penas e bochechas | #34d399 | Verde suave sem emissão |
| Prisma, presilhas e bainha | #fbbf24 | Facetas no peito e metal polido nas bordas |

**Geometria** — Duas plumas no cabelo e duas asas de três penas cada. Separar a ponta do lenço da asa esquerda para permitir o balanço.

**Textura** — Sorriso, marcas das bochechas e transição verde nas penas.

## Modelo 3D

A geometria do jogo vem do projeto "Zephyra" no 3D Builds (artefato privado: https://claude.ai/artifact/6r41uwhJQMGxnPqQybgS9E). A receita [3d/pecas.mjs](3d/pecas.mjs) define camadas, peças móveis e pinturas, e o script [montar.mjs](../kitsune_sol/3d/montar.mjs) gera src/game/zephyraMesh.ts. Não edite esse arquivo à mão: mude o projeto no 3D Builds e rode o script de novo.

Os olhos felizes (vitória), tontos (queda) e cansados (vida baixa) vêm do projeto "Rostos dos heróis" (artefato privado: https://claude.ai/artifact/5yb3pyQwYRmVJGpQTEDWCz), com receita comum em [../rostos/3d/rosto.mjs](../rostos/3d/rosto.mjs). O montar.mjs recebe a exportação dele como terceiro arquivo.
