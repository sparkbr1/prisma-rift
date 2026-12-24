# Salamira · 4★

[Três vistas](v1.png) · [Conceito aprovado](../elenco2/salamira.png)

- **Geometria** — Cabeça arredondada, avental, bolsa, frasco com rolha de folhas e cauda grossa com ponta de fogo.
- **Pintura** — Manchas na pele, costura da bolsa, folha do avental e nível da poção.
- **Articulações** — Mandíbula, ombros, cotovelos e pernas. Três juntas na cauda. Frasco preso a uma mão, com a outra de apoio.
- **Paleta sugerida** — coral #FF6058, vinho #532238, fogo #FF9920, creme #FFF0C6. Contorno #201633.
- **Montagem** — Manter uma só bolsa no quadril esquerdo e a base da cauda no centro das costas. A curva lateral é flexível.

## Modelo 3D

Aprovado. A receita é [3d/pecas.mjs](3d/pecas.mjs), convertida por art/kitsune_sol/3d/montar.mjs. Não edite src/game/salamiraMesh.ts à mão. Projeto privado no 3D Builds: https://claude.ai/artifact/NSu5UaK1uRSvv5FKaM5X6R

- **Sem arma**: o frasco é uma bola maciça de poção com rolha de folhas.
- **Partes separadas**: corpo, cabeça, cauda com fogo e os dois braços com o frasco.
- **Diferente do plano**: as duas mãos seguram o frasco e os braços se movem juntos. A cauda é uma parte só, sem três juntas, e a mandíbula não abre: a boca é pintada.
- **Cauda**: sai na diagonal, para a esquerda dela e para trás, e a curva aparece de frente, de perfil e por trás.
- **Pronto e desligado**: técnica (src/game/skillMoves.ts), invocação (src/game/summonScenes.ts), comemoração (src/game/heroMoods.ts) e retrato. O id está em `ComingHero` (src/game/creatureMeshes.ts).
