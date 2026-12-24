# Coralli · referência 02

![Coralli de frente, perfil e costas](v2.png)

Lança dos Recifes · Maré · Caçador · 4★

| Parte | Cor base | Acabamento |
| --- | --- | --- |
| Crista, túnica e cauda | #0ea5e9 | Azul acetinado |
| Rosto, gola e pérola | #fff1f2 | Difuso na pele e brilho pontual na pérola |
| Nadadeiras e prisma | #fb7185 | Coral fosco com facetas no peito |
| Tiara e guarnições | #fbbf24 | Ouro polido |

**Geometria** — Duas nadadeiras na cabeça, duas dorsais em leque e uma cauda com leque terminal. Preservar o vão entre a ponta da cauda e a nadadeira dorsal esquerda.

**Textura** — Escamas da túnica, onda dourada frontal, marcas das bochechas e sulcos dos leques.

## Modelo 3D

A geometria do jogo vem do projeto "Coralli, Sylphina e Lumina" no 3D Builds (artefato privado: https://claude.ai/artifact/46gh68RxNVgQt8moxUMzPN), onde os arquivos desta criatura começam com `coralli_`. A receita [3d/pecas.mjs](3d/pecas.mjs) define camadas, partes móveis e pinturas. O modelo segue a v2, sem armas. Não edite a malha gerada em src/game à mão.

Os olhos felizes (vitória), tontos (queda) e cansados (vida baixa) vêm do projeto "Rostos dos heróis" (artefato privado: https://claude.ai/artifact/5yb3pyQwYRmVJGpQTEDWCz), com receita comum em [../rostos/3d/rosto.mjs](../rostos/3d/rosto.mjs). O montar.mjs recebe a exportação dele como terceiro arquivo.
