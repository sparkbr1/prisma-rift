# Nerissa · 5★

[Três vistas](v1.png) · [Conceito aprovado](../elenco2/nerissa.png)

- **Geometria** — Capuz com duas pontas enroladas, manto aberto em arco, saia em dois babados e cauda com gota. Manter o manto atrás dos braços, preso à nuca.
- **Pintura** — Pintas brancas, degradê azul, filete dourado e tiras cruzadas das sapatilhas.
- **Articulações** — Ombros, cotovelos, quadris e tornozelos. Duas dobras por asa e três segmentos na cauda.
- **Paleta sugerida** — azul #1047EB, ciano #19CDFF, forro #EBEAFF, ouro #FFCD40. Contorno #201633.
- **Montagem** — A vista traseira mostra a cauda em repouso. Usar o comprimento e a curva do perfil para o modelo, com uma única gota na ponta.

## Modelo 3D

A geometria vem do projeto "Nerissa" no 3D Builds (artefato privado: https://claude.ai/artifact/4HWbzTAwycT3TXPQ38izC1) e os olhos feliz, tonto e cansado, do projeto "Rostos dos heróis". A receita é [3d/pecas.mjs](3d/pecas.mjs), convertida por art/kitsune_sol/3d/montar.mjs. A curva do manto e dos babados está em [3d/manto.mjs](3d/manto.mjs). Não edite src/game/nerissaMesh.ts à mão.

- **Partes móveis**: cabeça, braços, pernas, cauda e as duas asas do manto.
- **Manto**: a opção `drape` da receita faz as asas só balançarem de leve. Sem ela, o motor bate as asas e o manto descola do capuz.
- **Movimento**: cansaço, nocaute e comemoração em src/game/heroMoods.ts; técnica "Valsa da Ressaca" em src/game/skillMoves.ts; cenário da invocação em src/game/summonScenes.ts.
- **Ainda fora do jogo**: o id está em `ComingHero` (src/game/creatureMeshes.ts), fora do download em segundo plano. Para liberar, inclua o id em `CreatureVisualId` e os dados em data.ts, e tire-o de `ComingHero` e `COMING`.
