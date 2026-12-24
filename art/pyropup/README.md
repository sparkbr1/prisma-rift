# PyroPup · referência 01

![PyroPup de frente, perfil e costas](v1.png)

Filhote da Forja · Chama · Bastião · 3★

| Parte | Cor base | Acabamento |
| --- | --- | --- |
| Pelagem e mangas | #ea580c | Laranja fosco |
| Focinho, topete e gola | #ffedd5 | Creme com sombra pêssego |
| Cauda e prisma | #facc15 | Brasa com brilho interno e cristal facetado |
| Fivelas e biqueiras | #fbbf24 | Ouro polido |

**Geometria** — Duas orelhas caídas, focinho saliente, luvas grossas e uma cauda curta em chama, oculta de frente. Separar as orelhas dos punhos para o movimento de defesa.

**Textura** — Pontas amarelas das orelhas, sobrancelhas e tiras do avental de couro marrom (#704036).

## Modelo 3D

A geometria do jogo vem do projeto "PyroPup" no 3D Builds (artefato privado: https://claude.ai/artifact/XXjY3hnrLwZMZSFQfLcpax). A receita [3d/pecas.mjs](3d/pecas.mjs) define camadas, peças móveis e pinturas, e o script [montar.mjs](../kitsune_sol/3d/montar.mjs) gera src/game/pyropupMesh.ts. Não edite esse arquivo à mão: mude o projeto no 3D Builds e rode o script de novo.

Os olhos felizes (vitória), tontos (queda) e cansados (vida baixa) vêm do projeto "Rostos dos heróis" (artefato privado: https://claude.ai/artifact/5yb3pyQwYRmVJGpQTEDWCz), com receita comum em [../rostos/3d/rosto.mjs](../rostos/3d/rosto.mjs). O montar.mjs recebe a exportação dele como terceiro arquivo.
