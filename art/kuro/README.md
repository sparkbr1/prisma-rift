# Kuro · 3★

[Três vistas](v1.png) · [Conceito aprovado](../elenco2/kuro.png)

- **Geometria** — Orelhas pontudas, nó da faixa, casaco curto, patas e cauda curva sustentando o lampião esférico. Pendurar a chama sob a lanterna.
- **Pintura** — Ondas na faixa, marcas faciais, chamas na barra do casaco e nervuras do papel.
- **Articulações** — Orelhas, braços, pernas e três segmentos de cauda. Articular o lampião no gancho, mantendo a esfera longe do rosto.
- **Paleta sugerida** — carvão #241831, vermelho #E32129, laranja #FF831C, marfim #FFF4DB. Contorno #201633.

## Modelo 3D

Modelo aprovado. A receita é [3d/pecas.mjs](3d/pecas.mjs), convertida por art/kitsune_sol/3d/montar.mjs. Não edite src/game/kuroMesh.ts à mão. Projeto privado no 3D Builds: https://claude.ai/artifact/TunvDwp9mNsR81XP1YKJDp

- **Sem arma**: mãos vazias. A cauda segura um lampião de papel, que é um globo maciço com tampas e um pingente em forma de chama.
- **Partes separadas**: corpo, cabeça, duas orelhas, dois braços e a cauda com o lampião.
- **Diferente do plano**: a cauda é uma parte só, sem três segmentos. O lampião é uma parte à parte, presa à cauda, e balança um pouco atrasado para dar peso. As pernas não se movem.
- **Cauda**: sai na diagonal, para a esquerda dele e para trás, e fica longe do rosto também na comemoração.
- **Luz do lampião**: um sombreado de três tons virado para a câmera (`core` da camada `lamp`), sem malha extra.
- **Pronto e fora do sorteio**: técnica "Roda de Brasas", cena de invocação, comemoração, nocaute e retrato estão feitos. O id continua em `ComingHero` (src/game/creatureMeshes.ts) até ser liberado.
