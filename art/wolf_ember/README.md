# Lobo de Brasa · referência 02

![Lobo de Brasa de frente, perfil e costas](v2.png)

Chama · Comum · Contorno escuro e três bandas de luz. [Versão anterior](v1.png)

| Parte | Cor base | Acabamento |
| --- | --- | --- |
| Pelagem | #39333e | Carvão fosco |
| Crina | #e94025 | Pontas laranja e amarelas |
| Focinho | #aa958a | Sombra suave |
| Coleira | #ffbc25 | Ouro com pingente de brasa |

**Geometria** — Cabeça grande, focinho curto, orelhas baixas e olhos âmbar com expressão perdida. A crina em chamas domina o contorno. Manter o tronco arredondado, a barriga baixa e quatro patas curtas e grossas apoiadas no chão. Uma única cauda curta desce pelo centro da garupa, com a ponta em brasa.

**Textura** — Pintar os dedos e a transição da cauda. Na modelagem, aplicar o Y violeta (#b52aff), a pequena lasca acima dele e o brilho em uma máscara emissiva independente sobre a testa íntegra. Apagar o conjunto no resgate.

**Movimento** — Alternar as patas em diagonal com passos curtos. Abaixar a cabeça e deixar a crina e a cauda acompanharem o movimento com leve atraso.

## Modelo 3D

A geometria do jogo vem do projeto "Mobs padrão" no 3D Builds (artefato privado: https://claude.ai/artifact/WytmHvZNKrhB9CLkkM3G1b), onde os arquivos deste mob começam com `wolf_ember_`. A receita [3d/pecas.mjs](3d/pecas.mjs) usa a base comum [../mobs/receita.mjs](../mobs/receita.mjs). Placas só aparecem na variação Blindado e brasas só na Explosivo. A rachadura violeta é uma camada separada. Não edite a malha gerada em src/game à mão.

**Rosto** — `gaze` é o olhar da luta e `calm` o de depois da libertação, os dois pintados em 3d/pecas.mjs; o jogo troca um pelo outro quando a rachadura fecha.
