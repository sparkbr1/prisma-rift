# Slime de Musgo · referência 01

![Slime de Musgo de frente, perfil e costas](v1.png)

Brisa · Comum · Contorno escuro e três bandas de luz.

| Parte | Cor base | Acabamento |
| --- | --- | --- |
| Gel | #54db8a | Brilho leitoso, opaco |
| Musgo | #acd321 | Fosco |
| Prisma | #7ae332 | Facetado |
| Ouro | #ffbc25 | Brilho localizado |

**Geometria** — Cúpula baixa com base ondulada, touca de musgo e broto com duas folhas. Sem patas.

**Textura** — Pintar olhos, brilhos e losangos menores. Colocar a fenda na frente da touca. Usar máscara emissiva violeta em Y (#b52aff) com intensidade independente para apagar a marca ao salvar.

**Movimento** — Comprimir o corpo e atrasar a inclinação do broto durante o salto.

## Modelo 3D

A geometria do jogo vem do projeto "Mobs padrão" no 3D Builds (artefato privado: https://claude.ai/artifact/WytmHvZNKrhB9CLkkM3G1b), onde os arquivos deste mob começam com `slime_moss_`. A receita [3d/pecas.mjs](3d/pecas.mjs) usa a base comum [../mobs/receita.mjs](../mobs/receita.mjs). Placas só aparecem na variação Blindado e brasas só na Explosivo. A rachadura violeta é uma camada separada. Não edite a malha gerada em src/game à mão.

**Rosto** — `gaze` é o olhar da luta e `calm` o de depois da libertação, os dois pintados em 3d/pecas.mjs; o jogo troca um pelo outro quando a rachadura fecha.
