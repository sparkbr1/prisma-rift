# Arconte de Cristal · referência 01

![Arconte de Cristal de frente, perfil e costas](v1.png)

Maré · Chefe · Contorno escuro e três bandas de luz.

| Parte | Cor base | Acabamento |
| --- | --- | --- |
| Máscara | #10254c | Fosca |
| Gola | #006179 | Cetim escuro |
| Prismas | #27c9ff | Reflexos duros de água |
| Ouro | #ffbc25 | Brilho localizado |

**Geometria** — Um diamante invertido, máscara suspensa, coroa com três pontas, aro vertical e quatro fragmentos em dois pares. Sem braços ou pernas.

**Textura** — Pintar olhos e reflexos do lago. Aplicar a fenda na face frontal do diamante maior. Usar máscara emissiva violeta em Y (#b52aff) com intensidade independente para apagar a marca ao salvar.

**Movimento** — Fazer os quatro fragmentos orbitarem em alturas distintas. O perfil mostra a profundidade da órbita.

**Fúria a 50% de vida** — Acelerar a órbita e percorrer as facetas de baixo para cima com um reflexo branco.

Retrato após o resgate em [PNG](salvo.png) e [WebP de 512 px](salvo.webp).

## Modelo 3D

A geometria do jogo vem do projeto "Chefes de Prisma Rift" no 3D Builds (artefato privado: https://claude.ai/artifact/RPaXz9nc47n3J3fqT227hm), onde os arquivos deste chefe começam com `a_`. A receita [3d/pecas.mjs](3d/pecas.mjs) define partes móveis e pinturas; o que é comum aos chefes fica em [art/chefes/receita.mjs](../chefes/receita.mjs). A rachadura (`rachadura`) e os ramos que surgem na fúria (`rachadura_funda`) são peças soltas. Não edite a malha gerada em src/game à mão.
