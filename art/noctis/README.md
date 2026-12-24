# Noctis · 5★

[Três vistas](v1.png) · [Conceito aprovado](../elenco2/noctis.png)

- **Geometria** — Disco facial, sobrancelhas em V, monóculo estrelado no olho direito da ave, capa e luneta telescópica separada.
- **Pintura** — Constelações e galões da capa, reflexos da lente e penas do rosto.
- **Articulações** — Cabeça, asas, garras e duas abas da capa. Prender a luneta à mão direita com apoio da esquerda.
- **Paleta sugerida** — índigo #271657, âmbar #FFAB12, marfim #FFFADE, lente #25CCFF. Contorno #201633.

## Modelo 3D

A geometria vem do projeto "Noctis" no 3D Builds (artefato privado: https://claude.ai/artifact/E5qkSyikhqiagjJtdr1TsP) e os olhos feliz, tonto e cansado, do projeto "Rostos dos heróis". A receita é [3d/pecas.mjs](3d/pecas.mjs), convertida por art/kitsune_sol/3d/montar.mjs. Não edite src/game/noctisMesh.ts à mão.

- **Partes móveis**: cabeça, as duas abas da capa e o conjunto das mãos com a luneta (`scope`), que se inclina como um braço só.
- **Luneta**: brinquedo maciço, fechado nas duas pontas. A lente é inclinada para a frente para aparecer na batalha.
- **Nocaute**: o corpo desce (`ROBED` em src/game/heroMoods.ts), para as pernas não atravessarem a túnica.
- **Movimento**: cansaço, nocaute e comemoração em src/game/heroMoods.ts; técnica "Paralaxe" em src/game/skillMoves.ts; cenário da invocação em src/game/summonScenes.ts.
- **Ainda fora do jogo**: o id está em `ComingHero` (src/game/creatureMeshes.ts), fora do download em segundo plano. Para liberar, inclua o id em `CreatureVisualId` e os dados em data.ts, e tire-o de `ComingHero` e `COMING`.
