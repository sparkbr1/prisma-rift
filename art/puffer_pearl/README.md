# Baiacu de Pérola · modelo 3D

Mob do capítulo 4, elemento Maré. A arte de referência fica em [../cap4_mob](../cap4_mob/README.md).

A geometria do jogo vem do projeto "A Coroa das Marés" no 3D Builds (artefato privado: https://claude.ai/artifact/HwyFvdnLKamhZirpgLt5jV), onde os arquivos deste mob começam com `b_`. A receita [3d/pecas.mjs](3d/pecas.mjs) usa a base comum [../mobs/receita.mjs](../mobs/receita.mjs). Placas só aparecem na variação Blindado e brasas só na Explosivo. A rachadura violeta, que a prancha não mostra, é uma camada separada e se fecha na libertação. Não edite a malha gerada em src/game à mão.

**Movimento** (`src/game/foeMoves.ts`): incha enquanto o aviso enche, esvazia no golpe com um tranco para trás e vai embora girando como um balão solto.

**Rosto** — `gaze` é o olhar da luta e `calm` o de depois da libertação, os dois pintados em 3d/pecas.mjs; o jogo troca um pelo outro quando a rachadura fecha.
