# Kaze · 4★

[Três vistas](v1.png) · [Conceito aprovado](../elenco2/kaze.png)

- **Geometria** — Bico, máscara, crista dupla, asas dobradas, estojo cilíndrico a tiracolo e duas pontas do cachecol.
- **Pintura** — Recortes das penas internas, bordas douradas, linhas do estojo e sobrancelhas.
- **Articulações** — Cabeça, braços, pernas e raízes das asas. Duas juntas por fita do cachecol. Estojo preso ao tronco.
- **Paleta sugerida** — pinho #064B42, esmeralda #00A876, lima #C4F232, âmbar #FFAD22. Contorno #201633.
- **Montagem** — Um único estojo no quadril esquerdo, visível dos dois lados. A correia cruza o ombro direito. O cachecol acompanha o vento.

## Modelo 3D

Primeira versão, à espera de aprovação. A receita é [3d/pecas.mjs](3d/pecas.mjs), convertida por art/kitsune_sol/3d/montar.mjs. Não edite src/game/kazeMesh.ts à mão. O projeto no 3D Builds será criado depois da aprovação.

- **Sem arma**: o cilindro é um porta-mapas maciço, com as duas tampas fechadas.
- **Partes separadas**: corpo, cabeça, braços, asas e as duas pontas do cachecol.
- **Suposto**: o porta-mapas fica só na frente do quadril esquerdo, para não bater no braço, e o cachecol voa para trás e para a esquerda do herói.
- **Ainda fora do jogo**: o id está em `ComingHero` (src/game/creatureMeshes.ts). Comemoração, cansaço e nocaute estão em src/game/heroMoods.ts. Faltam técnica, retrato e cena de invocação.
