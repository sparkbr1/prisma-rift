# Lago de Cristal · crystal

[Enquadramento](v1.png) · [Peças para modelagem](pecas.png)

Câmera em retrato 9:16, inclinada cerca de 31° para baixo. Reservar o terço superior para a paisagem. Conferir os avisos vermelhos, orbes e barras também nas pontas das duas fileiras.

**Materiais** — Gelo leitoso fosco `#D5F1FC`, água `#1769B9`, rocha azul `#304D82` e gema `#2EDFD9`. Usar faces opacas com três tons de ciano para sugerir refração.

**Geometria** — Modelar o piso como placa contínua. Separar o lago da área tocável. Repetir prismas inclinados em alturas diferentes, rochas com neve, placas flutuantes e blocos de geleira. Concentrar a massa maior à direita para abrir a vista da cascata.

**Textura e movimento** — Pintar facetas suaves no piso e picos ao longe. Deslocar a textura da queda sobre uma faixa vertical e a espuma sobre o lago. Oscilar as placas devagar. Restringir reflexos à água distante.

**Meta móvel** — Até 6 mil triângulos visíveis de cenário, com 2 mil para gemas, 3 mil para gelo e rochas e mil para piso, água e cascata. Validar no aparelho com os personagens em cena.

## Modelo 3D

As peças do cenário vêm do projeto "Arena Lago de Cristal" no 3D Builds (artefato privado: https://claude.ai/artifact/QBqqgKHFq5smgjtw6nCBKB). A receita [3d/pecas.mjs](3d/pecas.mjs) define cores e partes móveis (dois grupos de placas de gelo), e `node art/kitsune_sol/3d/montar.mjs arenas/lago_cristal built.json` gera src/game/arenaCrystalMesh.ts. Não edite esse arquivo à mão.

Piso, céu, água e a luz de cada fase são pintados em src/game/arenaScenery.ts (tabela STAGE_LOOKS). O que é alto fica atrás de z = -8,7, fora da área jogável.
