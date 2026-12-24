# Golem de Musgo · referência 01

![Golem de Musgo de frente, perfil e costas](v1.png)

Brisa · Chefe · Contorno escuro e três bandas de luz.

| Parte | Cor base | Acabamento |
| --- | --- | --- |
| Rocha | #716663 | Fosca, planos largos |
| Musgo | #a4c928 | Aveludado, sombra verde |
| Esmeralda | #00c18d | Facetas luminosas |
| Ouro | #ffbc25 | Brilho localizado |

**Geometria** — Dois pés, dois punhos suspensos, sobrancelhas em bloco e ninho preso ao alto das costas. Modelar três ovos creme, com o central mais alto. No perfil, um fica atrás do outro.

**Textura** — Pintar as pintas verde-água e a trama dos galhos. Fixar a fenda na esmeralda do peito. Usar máscara emissiva violeta em Y (#b52aff) com intensidade independente para apagar a marca ao salvar.

**Movimento** — Elevar os punhos em sequência e inclinar as sobrancelhas. Manter o ninho nivelado.

**Fúria a 50% de vida** — Acelerar o balanço dos punhos e intensificar o verde dos olhos. Preservar a estabilidade dos ovos.

Retrato após o resgate em [PNG](salvo.png) e [WebP de 512 px](salvo.webp).

## Modelo 3D

A geometria do jogo vem do projeto "Chefes de Prisma Rift" no 3D Builds (artefato privado: https://claude.ai/artifact/RPaXz9nc47n3J3fqT227hm), onde os arquivos deste modelo começam com `g_`. A receita [3d/pecas.mjs](3d/pecas.mjs) define partes móveis e pinturas; o que é comum aos chefes fica em [art/chefes/receita.mjs](../chefes/receita.mjs). A rachadura (`rachadura`) e os ramos que surgem com pouca vida (`rachadura_funda`) são peças soltas. Os punhos sobem em sequência no golpe e as sobrancelhas trocam para a versão calma no resgate. Não edite a malha gerada em src/game à mão.
