# Folhito · 3★

[Três vistas](v1.png) · [Conceito aprovado](../elenco2/folhito.png)

- **Geometria** — Focinho, orelhas pequenas, colete curto, cauda larga e escudo de folha convexo com cabo na pata esquerda.
- **Pintura** — Máscara ocular, listras da cauda, nervuras do escudo e acabamento do colete.
- **Articulações** — Ombros e cotovelos para erguer a folha, pernas curtas e duas juntas na cauda. Usar o cabo como pivô do escudo.
- **Paleta sugerida** — castanha #975032, creme #FFE1AC, esmeralda #009951, lima #BDEA29. Contorno #201633.

## Modelo 3D

Aprovado e completo. Projeto privado no 3D Builds: https://claude.ai/artifact/65gKduHeM2PWHAucFSjj8Z. A receita é [3d/pecas.mjs](3d/pecas.mjs), convertida por art/kitsune_sol/3d/montar.mjs. Não edite src/game/folhitoMesh.ts à mão.

- **Folha**: placa grande e maciça de borda redonda, abaulada dos dois lados, segura pelo cabo. Vai junto com o braço esquerdo.
- **`shield: true`**: ao atacar, o braço da folha empurra para a frente em vez de subir, para ela não atravessar o rosto (src/game/models3d.ts). Vale para quem tiver um objeto grande no segundo braço.
- **Cauda**: listras claras e escuras são trechos do mesmo tubo, em uma parte móvel só. A arte sugere duas juntas.
- **Partes separadas**: corpo, cabeça, orelhas, braço direito, braço esquerdo e cauda. As pernas não se movem.
- **Ainda fora do jogo**: o id está em `ComingHero` (src/game/creatureMeshes.ts). Técnica Folha de Guarda (skillMoves.ts, com `broadLeaf`), invocação na clareira (summonScenes.ts), comemoração (heroMoods.ts) e retrato estão prontos.
