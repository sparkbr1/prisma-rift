# Lagarta de Guizo · modelo 3D

Mob do capítulo 5, elemento Éter. A arte de referência é [../capitulo5/conceito.png](../capitulo5/conceito.png). A receita [3d/pecas.mjs](3d/pecas.mjs) usa a base comum [../mobs/receita.mjs](../mobs/receita.mjs); o gerador da geometria está em `capturas/fases/bell_larva_gerador.mjs`, fora do repositório. Não edite a malha gerada em src/game à mão.

**Movimento** (`src/game/foeMoves.ts`): ergue a traseira e sacode o guizo enquanto o anel enche; no golpe, balança a cauda para a frente. A barra de vida fica acima do guizo.

Perfil e costas não aparecem na arte e seguem a lógica da frente.

**Rosto** — `gaze` é o olhar da luta e `calm` o de depois da libertação, os dois pintados em 3d/pecas.mjs; o jogo troca um pelo outro quando a rachadura fecha.
