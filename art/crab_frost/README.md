# Caranguejo Glacial · referência 01

![Caranguejo Glacial de frente, perfil e costas](v1.png)

Maré · Comum · Contorno escuro e três bandas de luz.

| Parte | Cor base | Acabamento |
| --- | --- | --- |
| Casco | #2944ba | Polido |
| Gelo | #63ceff | Facetas opacas |
| Ventre | #ffdfb0 | Fosco |
| Ouro | #ffbc25 | Brilho localizado |

**Geometria** — Seis patas de apoio, três de cada lado, e duas pinças independentes. Um prisma alto assentado no casco. No perfil a pinça próxima cobre a distante.

**Textura** — Pintar olhos, boca e reflexos. Centralizar a fenda na face frontal do prisma alto. Usar máscara emissiva violeta em Y (#b52aff) com intensidade independente para apagar a marca ao salvar.

**Movimento** — Deslocar lateralmente em dois tripés alternados. Abrir as pinças pelo dedo inferior.

## Modelo 3D

A geometria do jogo vem do projeto "Mobs padrão" no 3D Builds (artefato privado: https://claude.ai/artifact/WytmHvZNKrhB9CLkkM3G1b), onde os arquivos deste mob começam com `crab_frost_`. A receita [3d/pecas.mjs](3d/pecas.mjs) usa a base comum [../mobs/receita.mjs](../mobs/receita.mjs). Placas só aparecem na variação Blindado e brasas só na Explosivo. A rachadura violeta é uma camada separada. Não edite a malha gerada em src/game à mão.

**Rosto** — `gaze` é o olhar da luta e `calm` o de depois da libertação, os dois pintados em 3d/pecas.mjs; o jogo troca um pelo outro quando a rachadura fecha.
