# Nimbus · 3★

[Três vistas](v1.png) · [Conceito aprovado](../elenco2/nimbus.png)

- **Geometria** — Lã em grandes volumes arredondados, dois chifres em espiral, quatro cascos curtos, folha e sino.
- **Pintura** — Sombras das mechas menores, linhas dos chifres e fenda do sino.
- **Articulações** — Cabeça, orelhas, quatro patas e pêndulo do sino. Animar a flutuação pela raiz, mantendo os cascos alinhados no repouso.
- **Paleta sugerida** — menta #A5F5C9, jade #006249, lima #ADE531, ouro #FFC623. Contorno #201633.

## Modelo 3D

Aprovado e completo. Projeto privado no 3D Builds: https://claude.ai/artifact/6hbmxVY71ZxQ4w23iC8zcY. A receita é [3d/pecas.mjs](3d/pecas.mjs), convertida por art/kitsune_sol/3d/montar.mjs. Não edite src/game/nimbusMesh.ts à mão.

- **Sino**: usa o papel `tail`, para balançar com o movimento.
- **Partes separadas**: corpo, cabeça, orelhas, quatro patas e sino. A coleira some nas costas, debaixo da lã.
- **Ainda fora do jogo**: o id está em `ComingHero` (src/game/creatureMeshes.ts). Técnica Garoa de Algodão (skillMoves.ts, com `cloudlet`), invocação com os carneirinhos (summonScenes.ts), comemoração (heroMoods.ts) e retrato estão prontos.
