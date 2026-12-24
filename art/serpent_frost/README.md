# Serpente Glacial · referência 01

![Serpente Glacial de frente, perfil e costas](v1.png)

Maré · Chefe · Contorno escuro e três bandas de luz.

| Parte | Cor base | Acabamento |
| --- | --- | --- |
| Escamas | #183871 | Cetim azul |
| Capelo | #1fbdea | Gelo facetado |
| Ventre | #99e6fa | Fosco |
| Ouro | #ffbc25 | Brilho localizado |

**Geometria** — Uma espira na base, pescoço em S, capelo largo e dois chifres. A única ponta de cauda sobe à direita de quem olha de frente e à esquerda na vista traseira.

**Textura** — Pintar divisões ventrais e olhos. Aplicar a fenda abaixo da mandíbula, no ventre claro. Usar máscara emissiva violeta em Y (#b52aff) com intensidade independente para apagar a marca ao salvar.

**Movimento** — Fixar a espira no chão e distribuir a curva do bote pelo pescoço.

**Fúria a 50% de vida** — Erguer a cabeça, encurtar a preparação do balanço e realçar as arestas do capelo em ciano.

## Modelo 3D

A geometria do jogo vem do projeto "Chefes de Prisma Rift" no 3D Builds (artefato privado: https://claude.ai/artifact/RPaXz9nc47n3J3fqT227hm), onde os arquivos deste modelo começam com `f_`. A receita [3d/pecas.mjs](3d/pecas.mjs) define partes móveis e pinturas; o que é comum aos chefes fica em [art/chefes/receita.mjs](../chefes/receita.mjs). A rachadura (`rachadura`) e os ramos que surgem com pouca vida (`rachadura_funda`) são peças soltas. A espira fica presa ao chão; só pescoço e cabeça dão o bote. Não edite a malha gerada em src/game à mão.
