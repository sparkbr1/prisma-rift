# Élia, a Cartógrafa · modelo 3D

Chefe do capítulo 5, elemento Éter. A arte de referência é [../capitulo5/conceito.png](../capitulo5/conceito.png). A receita [3d/pecas.mjs](3d/pecas.mjs) usa a base comum [../chefes/receita.mjs](../chefes/receita.mjs); o gerador da geometria está em `capturas/fases/boss_elia_gerador.mjs`, fora do repositório. Não edite a malha gerada em src/game à mão.

**Movimento** (`src/game/foeMoves.ts`): o centro do anel escolhe a asa. Ela abre a do lado ameaçado, acende o círculo e recolhe a outra; com o anel no meio, abre as duas. Liberta da fenda, perde a rachadura e sorri.

Perfil e costas não aparecem na arte e seguem a lógica da frente.
