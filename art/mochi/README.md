# Mochi · 4★

[Três vistas](v1.png) · [Conceito aprovado](../elenco2/mochi.png)

- **Geometria** — Corpo de anta e lua em objetos independentes. Focinho curvo, orelhas redondas, quatro patas e manta curta. Modelar o crescente com espessura e estrela pendente.
- **Pintura** — Estrelas da testa e da manta, bochechas e brilho da lua. Bolha de sonho em efeito separado.
- **Articulações** — Raiz da lua independente do quadril. Animar tromba, orelhas, patas e pêndulo. Encaixar o corpo na concavidade conforme o conceito.
- **Paleta sugerida** — ameixa #552255, rosa #D864A3, ouro #FFBC19, baunilha #FFF3CF. Contorno #201633.

## Modelo 3D

Segunda versão, com o retoque pedido, à espera de aprovação. A receita é [3d/pecas.mjs](3d/pecas.mjs), convertida por art/kitsune_sol/3d/montar.mjs. Não edite src/game/mochiMesh.ts à mão. O projeto no 3D Builds será criado depois da aprovação.

- **Posição na lua**: corpo e cabeça são modelados de frente e girados pelas opções `place` e `turn` da receita, para o rosto olhar para a câmera e os movimentos seguirem o eixo de cada parte.
- **Partes separadas**: lua, pingente, corpo, cabeça com a tromba, orelhas e bolha de sonho. As patas ainda fazem parte do corpo.
- **Ainda fora do jogo**: o id está em `ComingHero` (src/game/creatureMeshes.ts). Animações, retrato e cena de invocação estão prontos.
- **Movimentos**: lua que embala, bolha que respira, comemoração, cansaço e nocaute (src/game/heroMoods.ts); técnica Lua de Ninar (src/game/skillMoves.ts); berçário de nuvens na invocação (src/game/summonScenes.ts).
