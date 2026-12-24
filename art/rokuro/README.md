# Rokuro · 4★

[Três vistas](v1.png) · [Conceito aprovado](../elenco2/rokuro.png)

- **Geometria** — Carapaça curva, elmo com um chifre bifurcado, ombreiras escalonadas, manoplas e nó da faixa.
- **Pintura** — Frisos das placas, oclusão entre lâminas, brilho dos olhos e textura da corda.
- **Articulações** — Pescoço, braços, punhos, quadris e joelhos. Fazer ombreiras acompanharem os braços sem furar o chifre.
- **Paleta sugerida** — amarelo #FFCC12, azul-noite #22204C, rubi #DA2440, olhos #42ECFF. Contorno #201633.

## Modelo 3D

Aprovado pelo Integrador. A receita é [3d/pecas.mjs](3d/pecas.mjs), convertida por art/kitsune_sol/3d/montar.mjs. Não edite src/game/rokuroMesh.ts à mão. [Projeto privado no 3D Builds](https://claude.ai/artifact/921P48Phob245Ax79yq5ZS).

- **Sem arma**: armadura em sólidos simples; o chifre é o do besouro, preso ao elmo, com as bordas arredondadas.
- **Partes separadas**: corpo, cabeça com elmo e chifre, e os dois braços, que levam ombreiras e mãos.
- **Suposto**: interior das ombreiras e encaixe do chifre por trás.
- **Ainda fora do jogo**: o id está em `ComingHero` (src/game/creatureMeshes.ts). Comemoração, cansaço e nocaute estão em src/game/heroMoods.ts. A técnica está em src/game/skillMoves.ts e a cena de invocação em src/game/summonScenes.ts. O retrato sai do próprio modelo.
