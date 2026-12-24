# Cristal Curativo · referência 01

![Cristal Curativo de frente, perfil e costas](v1.png)

Éter · Comum · Contorno escuro e três bandas de luz.

| Parte | Cor base | Acabamento |
| --- | --- | --- |
| Prisma | #d896ed | Vidro facetado opaco |
| Pedestal | #fff3e9 | Mármore acetinado |
| Cruz | #61fa87 | Emissão verde |
| Ouro | #ffbc25 | Brilho localizado |

**Geometria** — Base hexagonal escalonada, aros de ouro e um prisma suspenso. Objeto imóvel, sem rosto ou membros.

**Textura** — Pintar os veios e a cruz de cura na frente da base. Separar a fenda frontal do lilás do cristal com um centro branco. Usar máscara emissiva violeta em Y (#b52aff) com intensidade independente para apagar a marca ao salvar.

**Movimento** — Manter a base fixa. Elevar o prisma e pulsar a cruz ao curar o chefe.

## Modelo 3D

A geometria do jogo vem do projeto "Chefes de Prisma Rift" no 3D Builds (artefato privado: https://claude.ai/artifact/RPaXz9nc47n3J3fqT227hm), onde os arquivos deste modelo começam com `c_`. A receita [3d/pecas.mjs](3d/pecas.mjs) define partes móveis e pinturas; o que é comum aos chefes fica em [art/chefes/receita.mjs](../chefes/receita.mjs). A rachadura (`rachadura`) e os ramos que surgem com pouca vida (`rachadura_funda`) são peças soltas. A base fica parada; o prisma sobe quando o cristal cura. O instante da cura é deduzido da recarga da habilidade, porque o motor não avisa. Não edite a malha gerada em src/game à mão.
