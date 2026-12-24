# Fagulha Celeste · referência 01

![Fagulha Celeste de frente, perfil e costas](v1.png)

Faísca · Comum · Contorno escuro e três bandas de luz.

| Parte | Cor base | Acabamento |
| --- | --- | --- |
| Núcleo | #172454 | Esmalte escuro |
| Crista e raios | #ffcb19 | Facetas amarelas |
| Olhos | #f69b10 | Brilho pontual |
| Ouro | #ffbc25 | Brilho localizado |

**Geometria** — Esfera com uma crista curva, dois raios laterais e um pequeno topázio abaixo dos olhos. Os raios se sobrepõem no perfil.

**Textura** — Pintar olhos, sobrancelhas e reflexo da esfera. Fixar a fenda sob a crista. Usar máscara emissiva violeta em Y (#b52aff) com intensidade independente para apagar a marca ao salvar.

**Movimento** — Flutuar em arco curto e inclinar os raios em sentidos opostos.

## Modelo 3D

A geometria do jogo vem do projeto "Mobs padrão" no 3D Builds (artefato privado: https://claude.ai/artifact/WytmHvZNKrhB9CLkkM3G1b), onde os arquivos deste mob começam com `wisp_storm_`. A receita [3d/pecas.mjs](3d/pecas.mjs) usa a base comum [../mobs/receita.mjs](../mobs/receita.mjs). Placas só aparecem na variação Blindado e brasas só na Explosivo. A rachadura violeta é uma camada separada. Não edite a malha gerada em src/game à mão.

**Rosto** — `gaze` é o olhar da luta e `calm` o de depois da libertação, os dois pintados em 3d/pecas.mjs; o jogo troca um pelo outro quando a rachadura fecha.
