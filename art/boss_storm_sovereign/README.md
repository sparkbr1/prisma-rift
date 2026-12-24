# Soberano da Tempestade · referência 02

![Soberano da Tempestade de frente, perfil e costas](v2.png)

Faísca · Chefe · Contorno escuro e três bandas de luz. [Versão anterior](v1.png)

| Parte | Cor base | Acabamento |
| --- | --- | --- |
| Nuvens | #351359 | Volutas com luz roxa |
| Rosto e núcleo | #10091c | Quase preto |
| Coroa, punhos e cinto | #c4c0d7 | Prata facetada |
| Raios e olhos | #eafaff | Branco com borda azul |

**Geometria** — Manto largo de nuvens em espiral sobre os ombros e as costas, dois braços e duas botas. Coroa de prata com três raios, o central mais alto. Uma única lança flutua à direita do chefe. Aparece à esquerda na vista frontal e à direita na traseira. O corpo a encobre no perfil. O losango do peito fica rente às nuvens.

**Textura** — Preservar o fundo quase preto dentro da moldura de prata. Na modelagem, aplicar o Y violeta (#b52aff) com miolo claro e halo em uma máscara emissiva independente. Apagar só a rachadura e seu halo no resgate, mantendo os raios e os olhos acesos.

**Movimento** — Separar lança, coroa, braços e volumes de nuvem. A lança acompanha a mão sem tocá-la.

**Fúria a 50% de vida** — Inclinar a lança para a frente, acelerar sua oscilação e pulsar a luz branco-azulada dos olhos e da coroa.

## Modelo 3D

A geometria do jogo vem do projeto "Chefes de Prisma Rift" no 3D Builds (artefato privado: https://claude.ai/artifact/RPaXz9nc47n3J3fqT227hm), onde os arquivos deste chefe começam com `s_`. A receita [3d/pecas.mjs](3d/pecas.mjs) define partes móveis e pinturas; o que é comum aos chefes fica em [art/chefes/receita.mjs](../chefes/receita.mjs). A rachadura (`rachadura`) e os ramos que surgem na fúria (`rachadura_funda`) são peças soltas. A lança flutuante da prancha não foi modelada: no lugar dela paira um raio achatado, igual aos da coroa. Os braços (`arm`) são partes móveis, para os gestos em src/game/foeMoves.ts. Não edite a malha gerada em src/game à mão.
