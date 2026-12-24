# Zizi · 3★

[Três vistas](v1.png) · [Conceito aprovado](../elenco2/zizi.png)

- **Geometria** — Capuz, duas hastes grossas com esferas, quatro asas com borda opaca e uma lanterna em forma de gota. Testar hastes com pelo menos 1 px na miniatura de 40 px.
- **Pintura** — Nervuras internas, brilho amarelo das pontas, reflexos na gota e frisos da roupa.
- **Articulações** — Duas juntas por antena, pivô por asa, ombros, cotovelos e pernas. Prender a alça a uma mão e alinhar a outra ao mesmo ponto.
- **Paleta sugerida** — amarelo #FFDE24, mel #FFAE12, índigo #291D4B, limão #FFF3A0. Contorno #201633.

## Modelo 3D

Completo. Projeto privado no 3D Builds: https://claude.ai/artifact/ANzqHTfiSToaxhi8gdceGW. A receita é [3d/pecas.mjs](3d/pecas.mjs), convertida por art/kitsune_sol/3d/montar.mjs. Não edite src/game/ziziMesh.ts à mão.

- **Braços**: as duas mãos seguram a lanterna, então os dois braços e ela são uma parte móvel só, que inclina a partir dos ombros.
- **Antenas**: usam o papel `ear`; a luz e o anel vão junto. A arte sugere duas juntas por antena, o modelo tem uma.
- **Asas**: batem de verdade (sem `drape`) e são opacas, com as nervuras pintadas na frente e atrás.
- **Pintura em parte espelhada (`twin`)**: use sempre `sides` = [1], senão uma cópia fica solta no ar.
- **Ainda fora do jogo**: o id está em `ComingHero` (src/game/creatureMeshes.ts). Técnica Sinal de Volta (skillMoves.ts), invocação no caminho dos lampiões (summonScenes.ts), comemoração (heroMoods.ts) e retrato estão prontos.
