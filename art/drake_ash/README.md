# Draco de Cinzas · referência 01

![Draco de Cinzas de frente, perfil e costas](v1.png)

Chama · Comum · Contorno escuro e três bandas de luz.

| Parte | Cor base | Acabamento |
| --- | --- | --- |
| Couro | #df352c | Fosco |
| Basalto | #483646 | Planos escuros |
| Ventre | #edbc95 | Bandas suaves |
| Ouro | #ffbc25 | Brilho localizado |

**Geometria** — Quadrúpede baixo de focinho rombo, quatro patas curtas, duas asas pequenas e uma cauda grossa. Placas da nuca à cauda, sem chifres.

**Textura** — Pintar faixas do ventre e marcas douradas nas patas e na cauda. Aplicar a fenda na testa. Usar máscara emissiva violeta em Y (#b52aff) com intensidade independente para apagar a marca ao salvar.

**Movimento** — Balançar a cauda rente ao chão e abrir as asas curtas ao avançar.

## Modelo 3D

A geometria do jogo vem do projeto "Mobs padrão" no 3D Builds (artefato privado: https://claude.ai/artifact/WytmHvZNKrhB9CLkkM3G1b), onde os arquivos deste mob começam com `drake_ash_`. A receita [3d/pecas.mjs](3d/pecas.mjs) usa a base comum [../mobs/receita.mjs](../mobs/receita.mjs). Placas só aparecem na variação Blindado e brasas só na Explosivo. A rachadura violeta é uma camada separada. Não edite a malha gerada em src/game à mão.

**Rosto** — `gaze` é o olhar da luta e `calm` o de depois da libertação, os dois pintados em 3d/pecas.mjs; o jogo troca um pelo outro quando a rachadura fecha.
