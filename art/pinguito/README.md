# Pinguito · 3★

[Três vistas](v1.png) · [Conceito aprovado](../elenco2/pinguito.png)

- **Geometria** — Crista azul, bico, capa curta, dois patins com lâmina e uma espada de gelo na nadadeira direita. Usar o fio inferior dos patins como chão.
- **Pintura** — Máscara facial, botões, losangos das botas e reflexos facetados na espada.
- **Articulações** — Cabeça, nadadeiras, quadris e tornozelos. Espada rígida acompanha a nadadeira. Articular a capa no colarinho.
- **Paleta sugerida** — cobalto #1347BE, gelo #32DBFF, ouro #FFC126, branco #FFF9EF. Contorno #201633.

## Modelo 3D

Aprovado e completo. Projeto privado no 3D Builds: https://claude.ai/artifact/HTp9N2xfqmkEn29mrHwUcr. A receita é [3d/pecas.mjs](3d/pecas.mjs), convertida por art/kitsune_sol/3d/montar.mjs. Não edite src/game/pinguitoMesh.ts à mão.

- **Pingente de gelo no lugar da espada**: é uma peça maciça, grossa e de ponta redonda, sem fio nem cabo, mais curta que na arte, presa a uma pulseira na nadadeira direita. Não tem arquivo próprio: está em `pedras`, com as pedras da tiara, dos discos, do broche e das botas (opções `from` e `only` de montar.mjs).
- **Topete**: quatro mechas em S, com pontas soltas, que saem de um V na nuca.
- **Capa**: abre em sino, com a ponta de trás solta.
- **Patins**: barra larga e maciça de borda redonda, com dois apoios de cada lado. O chão é a parte de baixo dela.
- **Partes separadas**: corpo, cabeça, nadadeira direita, nadadeira esquerda e penas da cauda. A capa vai junto com o corpo, e as pernas não se movem.
- **Nocaute**: a nadadeira direita abre para o lado, para o gelo não atravessar o chão (`ARM_ASIDE` em src/game/heroMoods.ts).
- **Ainda fora do jogo**: o id está em `ComingHero` (src/game/creatureMeshes.ts). Técnica Corte de Retorno (skillMoves.ts), invocação no rinque à noite (summonScenes.ts), comemoração (heroMoods.ts) e retrato estão prontos.
