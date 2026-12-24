# Kirion · 5★

[Três vistas](v1.png) · [Conceito aprovado](../elenco2/kirion.png)

- **Geometria** — Tronco horizontal, quatro patas independentes, cascos, juba em mechas, galhada bifurcada e cauda de nuvem. A pata distante fica parcialmente oculta no perfil.
- **Pintura** — Raios dos flancos, marcas das bochechas e canal ciano da galhada.
- **Articulações** — Pescoço, mandíbula, quatro cadeias de patas e base da cauda. Galhada rígida presa ao crânio.
- **Paleta sugerida** — ouro #FFCA10, índigo #292052, gelo #29E4FF, creme #FFF3DF. Contorno #201633.

## Modelo 3D

A geometria vem do projeto "Kirion" no 3D Builds (artefato privado: https://claude.ai/artifact/XfBya2GH18sHAhsVdJmtYQ) e os olhos feliz, tonto e cansado, do projeto "Rostos dos heróis". A receita é [3d/pecas.mjs](3d/pecas.mjs), convertida por art/kitsune_sol/3d/montar.mjs. Não edite src/game/kirionMesh.ts à mão.

- **Partes móveis**: cabeça com galhada, orelhas, cauda e quatro patas (papel `leg`, giram no alto da pata). A mandíbula não abre.
- **Movimento**: cansaço, nocaute e comemoração em src/game/heroMoods.ts; chegada "Bosque de Raios" em src/game/skillMoves.ts; cenário da invocação em src/game/summonScenes.ts.
- **Pelo e galhada**: o tom escuro sai da direção de cada face (`facets`) e os brilhos são peças finas (`_luz`). As mechas usam `soft: true`, que solda os vincos e deixa a malha leve.
- **Ainda fora do jogo**: o id está em `ComingHero` (src/game/creatureMeshes.ts), fora do download em segundo plano. Para liberar, inclua o id em `CreatureVisualId` e os dados em data.ts, tire-o de `ComingHero` e `COMING`, e ligue `SUMMON_SCENES` em `buildClimate`, no app.ts.
