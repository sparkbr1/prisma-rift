# Kitsune Sol · referência 01

![Kitsune Sol de frente, perfil e costas](v1.png)

A vista traseira define as três caudas. Na vista lateral, duas se sobrepõem. A habilidade Dança das Nove Brasas pode formar nove brasas com três disparos por cauda sem alterar a anatomia.

| Parte | Cor base | Acabamento |
| --- | --- | --- |
| Capuz, túnica e caudas | #ff6b4a | Fosco, quatro bandas de luz, sombra vermelha |
| Rosto, gola e patas | #fff4e6 | Creme com sombra pêssego, sem emissão |
| Filetes e orelhas | #fbbf24 | Dourado com brilho localizado |
| Prisma e pontas | #fbbf24 | Facetas claras, emissão suave apenas nesses volumes |

Para o modelo em batalha, priorizar o espaço entre as pontas, a altura das orelhas e o contraste do rosto. Reservar marcas das bochechas e almofadas das patas para detalhes de textura. Conferir em rotação se a cauda central encobre o lenço. A prancha é referência de produção e fica fora do pacote do jogo.

## Modelo 3D

A geometria do jogo vem do projeto "Kitsune Sol" no 3D Builds (artefato privado: https://claude.ai/artifact/WopgcghAv6VP1N8AzBZ7dC). A receita [3d/pecas.mjs](3d/pecas.mjs) define camadas, peças móveis e pinturas, e o script [3d/montar.mjs](3d/montar.mjs), o mesmo para todas as criaturas, reduz as malhas e gera src/game/kitsuneSolMesh.ts. Não edite esse arquivo à mão: mude o projeto no 3D Builds e rode o script de novo. O uso está no topo dele.

Os olhos felizes (vitória), tontos (queda) e cansados (vida baixa) vêm do projeto "Rostos dos heróis" (artefato privado: https://claude.ai/artifact/5yb3pyQwYRmVJGpQTEDWCz), com receita comum em [../rostos/3d/rosto.mjs](../rostos/3d/rosto.mjs). O montar.mjs recebe a exportação dele como terceiro arquivo.
